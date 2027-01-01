"use client"

import { useEffect, useId, useRef, useState, type KeyboardEvent, type RefObject } from "react"
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { dateMessages, fullDate, useToday, type DateMessages, type DateRules } from "./date-box"
import { addDays, addMonths, daysBetween, endOfMonth, firstWeekday, startOfMonth, weekdayOf, writeDay, type Day } from "./date-reading"

export type CalendarGridProps = DateRules & {
  /** One day has the same start and end. */
  start?: Day | null
  end?: Day | null
  onPick: (day: Day) => void
  /** The day under the pointer or the focus, to show what a choice would give. */
  onPoint?: (day: Day | null) => void
  /** Why a free day cannot be chosen just now, such as "The most is 28 days". These days are fainter, not crossed out. */
  unreachable?: DateRules["unavailable"]
  /** The day to begin at, when it is not the start. Change the key to use another one later. */
  show?: Day | null
  /** 0 is Sunday. By default the habit of the locale. */
  firstDay?: number
  /** How many months stand side by side. */
  months?: 1 | 2
  /** The day that has the focus. Use it to move the focus here. */
  first?: RefObject<HTMLButtonElement | null>
  messages?: Partial<DateMessages>
  className?: string
}

const arrow = "[&_svg]:rtl:-scale-x-100"
const pressed = "border-[color-mix(in_oklab,var(--primary)_72%,black)] bg-primary font-semibold text-primary-foreground shadow-[0_2px_0_color-mix(in_oklab,var(--primary)_72%,black)] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:forced-color-adjust-none"

/** Months of days. Arrows move by day and week, Home and End by week, Page Up and Page Down by month, with Shift by year. */
export function CalendarGrid({ locale = "en", min, max, unavailable, unreachable, today: fixed, start = null, end = null, show: showFirst, onPick, onPoint, firstDay = firstWeekday(locale), months = 1, first, messages, className }: CalendarGridProps) {
  const t = { ...dateMessages, ...messages }
  const id = useId()
  const own = useRef<HTMLButtonElement>(null)
  const active = first ?? own
  const today = useToday(fixed) || (start ?? "2000-01-01")
  const clamp = (day: Day) => (min && day < min ? min : max && day > max ? max : day)
  const [at, setAt] = useState(() => clamp(showFirst ?? start ?? end ?? today))
  const [month, setMonth] = useState(() => {
    const month = startOfMonth(at)
    // Two months end with this one when nothing can be chosen after it.
    return months > 1 && max && addMonths(month, 1) > max ? addMonths(month, -1) : month
  })
  const [choosing, setChoosing] = useState(false)
  const [pointed, setPointed] = useState<Day | null>(null)
  const move = useRef(false)

  useEffect(() => {
    if (!move.current) return
    move.current = false
    active.current?.focus()
  })

  function show(next: Day) {
    setMonth(next)
    const last = endOfMonth(addMonths(next, months - 1))
    // One visible day always stays reachable with Tab.
    if (at < next || at > last) setAt(clamp(addMonths(at, Math.round(daysBetween(startOfMonth(at), at < next ? next : startOfMonth(last)) / 30.4))))
  }
  function go(day: Day) {
    const next = clamp(day)
    setAt(next)
    const its = startOfMonth(next)
    if (its < month) setMonth(its)
    else if (its > addMonths(month, months - 1)) setMonth(addMonths(its, 1 - months))
    move.current = true
  }

  function press(event: KeyboardEvent<HTMLTableElement>) {
    const back = getComputedStyle(event.currentTarget).direction === "rtl" ? 1 : -1
    const place = (weekdayOf(at) - firstDay + 7) % 7
    const to: Record<string, () => Day> = {
      ArrowLeft: () => addDays(at, back),
      ArrowRight: () => addDays(at, -back),
      ArrowUp: () => addDays(at, -7),
      ArrowDown: () => addDays(at, 7),
      Home: () => addDays(at, -place),
      End: () => addDays(at, 6 - place),
      PageUp: () => addMonths(at, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(at, event.shiftKey ? 12 : 1),
    }
    const next = to[event.key]
    if (!next || event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    go(next())
  }

  const step = choosing ? 12 : 1
  const before = !!min && (choosing ? `${month.slice(0, 4)}-01-01` : month) <= min
  const lastShown = choosing ? `${month.slice(0, 4)}-12-31` : endOfMonth(addMonths(month, months - 1))
  const after = !!max && lastShown >= max
  const turn = (by: 1 | -1) => {
    const next = addMonths(month, by * step)
    show(startOfMonth(by < 0 && min && next < min ? min : by > 0 && max && addMonths(next, months - 1) > max ? addMonths(max, 1 - months) : next))
  }
  const reason = pointed && (unavailable?.(pointed) || unreachable?.(pointed))
  const panels = choosing ? [month] : Array.from({ length: months }, (_, i) => addMonths(month, i))
  const point = (day: Day | null) => { setPointed(day); onPoint?.(day) }

  return (
    <div className={cn("min-w-0 text-foreground", className)}>
      <div className="flex gap-6">
        {panels.map((panel, index) => {
          const lead = (weekdayOf(panel) - firstDay + 7) % 7
          const title = writeDay(panel, locale, { month: "long", year: "numeric" })
          return (
            <div key={index} className="min-w-0 flex-1 sm:w-70 sm:flex-none">
              <div className="flex h-10 items-center gap-1">
                {index === 0 && <Button variant="ghost" size="icon" aria-label={choosing ? t.previousYear : t.previous} disabled={before} onClick={() => turn(-1)} className={arrow}><ChevronLeft aria-hidden /></Button>}
                {index === 0 ? (
                  <Button variant="ghost" aria-expanded={choosing} aria-label={t.chooseMonth(title)} onClick={() => setChoosing(!choosing)} className="min-w-0 flex-1 px-2 text-base font-semibold tracking-[-0.015em]">
                    <span id={`${id}-${index}`} className="truncate">{choosing ? writeDay(panel, locale, { year: "numeric" }) : title}</span>
                    <ChevronDown aria-hidden className={cn("size-3.5 text-muted-foreground", choosing && "rotate-180")} />
                  </Button>
                ) : (
                  <span id={`${id}-${index}`} className="min-w-0 flex-1 truncate ps-10 text-center text-base font-semibold tracking-[-0.015em]">{title}</span>
                )}
                {index === panels.length - 1 && <Button variant="ghost" size="icon" aria-label={choosing ? t.nextYear : t.next} disabled={after} onClick={() => turn(1)} className={arrow}><ChevronRight aria-hidden /></Button>}
              </div>
              {choosing ? (
                <div className="grid h-70 grid-cols-3 gap-2 pt-3 pb-1 pointer-coarse:h-77">
                  {Array.from({ length: 12 }, (_, i) => {
                    const one = `${panel.slice(0, 4)}-${String(i + 1).padStart(2, "0")}-01`
                    return (
                      <button
                        key={i}
                        type="button"
                        aria-current={one === startOfMonth(at) || undefined}
                        disabled={(!!max && one > max) || (!!min && endOfMonth(one) < min)}
                        onClick={() => { setChoosing(false); setAt(clamp(addDays(one, Math.min(Number(at.slice(8)), Number(endOfMonth(one).slice(8))) - 1))); setMonth(months > 1 && max && addMonths(one, 1) > max ? addMonths(one, -1) : one); move.current = true }}
                        className={cn("rounded-lg border border-transparent text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40", one === startOfMonth(at) && pressed, one === startOfMonth(at) && "hover:bg-primary")}
                      >
                        {writeDay(one, locale, { month: "short" })}<span className="sr-only"> {writeDay(one, locale, { year: "numeric" })}</span>
                      </button>
                    )
                  })}
                </div>
              ) : (
                <table role="grid" aria-labelledby={`${id}-${index}`} onKeyDown={press} onPointerLeave={() => point(null)} className="block w-full border-collapse">
                  <thead className="block">
                    <tr className="grid h-8 grid-cols-7 items-center">
                      {Array.from({ length: 7 }, (_, i) => {
                        const day = addDays(panel, i - lead)
                        return <th key={i} scope="col" abbr={writeDay(day, locale, { weekday: "long" })} className="text-center text-xs font-normal text-muted-foreground">{writeDay(day, locale, { weekday: locale.startsWith("ar") || locale.startsWith("fa") ? "narrow" : "short" }).replace(/\.$/, "").slice(0, 3)}</th>
                      })}
                    </tr>
                  </thead>
                  {/* Always six weeks high, so the panel does not jump between months. */}
                  <tbody className="block h-62 pointer-coarse:h-69">
                    {Array.from({ length: Math.ceil((lead + Number(endOfMonth(panel).slice(8))) / 7) }, (_, week) => (
                      <tr key={week} className="grid grid-cols-7 pb-0.5">
                        {Array.from({ length: 7 }, (_, i) => {
                          const day = addDays(panel, week * 7 + i - lead)
                          if (day.slice(0, 7) !== panel.slice(0, 7)) return <td key={i} />
                          const isStart = day === start, isEnd = day === end
                          const inside = !!start && !!end && day >= start && day <= end
                          const chosen = isStart || isEnd
                          const out = (!!min && day < min) || (!!max && day > max)
                          const taken = !out && unavailable?.(day)
                          const why = taken || (!out && unreachable?.(day))
                          const off = out || !!why
                          return (
                            <td
                              key={i}
                              role="gridcell"
                              aria-selected={inside || chosen}
                              className={cn("relative", inside && start !== end && "bg-primary/20", isStart && "rounded-s-lg", isEnd && "rounded-e-lg", inside && i === 0 && "rounded-s-lg", inside && i === 6 && "rounded-e-lg")}
                            >
                              <button
                                ref={day === at ? active : undefined}
                                type="button"
                                tabIndex={day === at ? 0 : -1}
                                aria-label={[writeDay(day, locale, fullDate), day === today && t.today, why].filter(Boolean).join(", ")}
                                aria-current={day === today ? "date" : undefined}
                                aria-disabled={off || undefined}
                                onClick={() => { setAt(day); if (!off) onPick(day); else point(day) }}
                                onFocus={() => point(day)}
                                onBlur={() => setPointed(null)}
                                onPointerEnter={(event) => { if (event.pointerType === "mouse") point(day) }}
                                className={cn(
                                  "relative grid h-10 w-full touch-manipulation place-items-center rounded-lg border border-transparent text-sm tabular-nums select-none focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring pointer-coarse:h-11",
                                  chosen ? pressed : off ? "cursor-default text-muted-foreground" : "font-medium hover:border-input",
                                  off && !chosen && !taken && "opacity-45",
                                  taken && !chosen && "line-through decoration-1"
                                )}
                              >
                                {new Intl.NumberFormat(locale).format(Number(day.slice(8)))}
                                {day === today && <span aria-hidden className="absolute bottom-1 h-0.5 w-4 rounded-full bg-current" />}
                              </button>
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )
        })}
      </div>
      {(unavailable || unreachable) && <p aria-live="polite" className="min-h-5 text-sm leading-5 text-pretty">{reason && pointed ? t.unavailable(writeDay(pointed, locale, { day: "numeric", month: "long" }), reason) : ""}</p>}
    </div>
  )
}
