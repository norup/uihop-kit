"use client"

import { useId, useRef, useState, type ComponentProps, type ReactNode } from "react"
import { CalendarDays, CircleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import { CalendarGrid, CalendarPopup, DateBox, dateMessages, knownDay, LeafKey, useToday, useWide, writeDay, type DateDetails, type DateOrder, type DateRules, type DateWords, type Day } from "@/components/ui/date-picker"
import { checkRange, countDays, inOrder, pickDay, type DateRangeValue, type RangeDraft } from "./range-rules"
import { cn } from "@/lib/utils"

export type { DateRangeValue }

const english = {
  ...dateMessages,
  start: "Start",
  end: "End",
  chooseStart: "Choose the first day",
  chooseEnd: "Choose the last day",
  /** The length of the range. Both ends count. Return nights here if you sell nights. */
  days: (count: number) => (count === 1 ? "1 day" : `${count} days`),
  noEnd: "No end",
  order: "The end is before the start.",
  swap: "Change them round",
  long: (chosen: string, most: string) => `This is ${chosen}. The most is ${most}.`,
  shorten: (end: string) => `End on ${end}`,
  taken: (day: string, reason: string) => `This goes over ${day}: ${reason}`,
  presets: "Ready-made ranges",
  /** The compact control in words. */
  any: "Any time",
  between: (start: string, end: string, length: string) => `${start} to ${end}, ${length}`,
  since: (start: string) => `From ${start}`,
}
export type DateRangeMessages = typeof english

export type DateRangePreset = DateRangeValue & { label: string }

export type DateRangeProps = Omit<ComponentProps<"fieldset">, "onChange" | "defaultValue" | "children" | "name"> & DateRules & {
  label: ReactNode
  hint?: ReactNode
  /** What to do next, for example after the server refused the range. */
  error?: ReactNode
  /** The range when you control it. `null` means empty, or not usable yet. */
  value?: DateRangeValue | null
  defaultValue?: DateRangeValue | null
  /** Sends only a complete range that follows every rule. Sends `null` instead, and `empty` tells if both fields are empty. */
  onValueChange?: (value: DateRangeValue | null, details: DateDetails) => void
  /** Ranges to choose with one press, such as "Last month". Calculate their days yourself. */
  presets?: readonly DateRangePreset[]
  /** The longest range. Both ends count. */
  maxDays?: number
  /** Allows a range without an end. `end` is then null. */
  openEnd?: boolean
  /** Send the days with a form. */
  startName?: string
  endName?: string
  required?: boolean
  readOnly?: boolean
  /** `compact` is one control as high as Input and Select, for a row of filters. It says the range in words. */
  size?: "default" | "compact"
  firstDay?: number
  order?: DateOrder
  words?: Partial<DateWords>
  /** Replace any text, for example to translate it. */
  messages?: Partial<DateRangeMessages>
}

const blank: RangeDraft = { start: null, end: null }
const toDraft = (value: DateRangeValue | null | undefined): RangeDraft => (value ? { start: knownDay(value.start), end: knownDay(value.end) } : blank)
const clear = { start: false, end: false }
const same = (a: RangeDraft, b: RangeDraft) => a.start === b.start && a.end === b.end

/** Two days joined by the time between them. Type both, press them in one calendar, or take a ready-made range. */
export function DateRange({ label, hint, error, value, defaultValue = null, onValueChange, presets = [], maxDays, openEnd = false, startName, endName, required, disabled, readOnly, size = "default", locale = "en", min, max, unavailable, today, firstDay, order, words, messages, className, ...props }: DateRangeProps) {
  const t = { ...english, ...messages }
  const id = useId()
  const compact = size === "compact"
  const now = useToday(today)
  // Two months and the ready-made ranges need this much room.
  const roomy = useWide(presets.length ? 54 : 44)
  const first = useRef<HTMLButtonElement>(null)
  const [draft, setDraft] = useState(() => toDraft(value === undefined ? defaultValue : value))
  const [sent, setSent] = useState(draft)
  const [empty, setEmpty] = useState(!draft.start && !draft.end)
  // Fields with a text that is not a day. An end that cannot be read is not the same as no end.
  const [unread, setUnread] = useState({ start: false, end: false })
  const [version, setVersion] = useState(0)
  const [open, setOpen] = useState<"start" | "end" | null>(null)
  const [picking, setPicking] = useState<"start" | "end">("start")
  const [pointed, setPointed] = useState<Day | null>(null)
  const [typing, setTyping] = useState(false)
  const [touched, setTouched] = useState(false)
  // Only the start was pressed. "No end" has its own button, so closing now is not a choice.
  const [half, setHalf] = useState(false)
  const [seen, setSeen] = useState<Day | null>(null)

  const rules = { maxDays, openEnd, unavailable }
  const good = (range: RangeDraft, bad: typeof unread) => (range.start && !bad.start && !bad.end && !checkRange(range, rules) ? range : blank)

  // A new range from the parent replaces this one. Our own range coming back does not.
  const given = value === undefined ? sent : toDraft(value)
  if (!same(given, sent)) {
    setSent(given)
    setDraft(given)
    setEmpty(!given.start && !given.end)
    setUnread(clear)
    setVersion(version + 1)
  }

  function send(next: RangeDraft, bad = clear) {
    setDraft(next)
    setUnread(bad)
    if (bad === clear) setVersion(version + 1)
    const { start, end } = good(next, bad)
    const nothing = !next.start && !next.end && !bad.start && !bad.end
    if (same({ start, end }, sent) && nothing === empty) return
    setSent({ start, end })
    setEmpty(nothing)
    onValueChange?.(start ? { start, end } : null, { empty: nothing })
  }
  function toggle(side: "start" | "end", next: boolean) {
    if (next) {
      setPicking(side === "end" && !draft.start ? "start" : side)
      setPointed(null)
      setSeen(null)
      setHalf(false)
      return setOpen(side)
    }
    setOpen(null)
    setTouched(true)
    // A filter only changes when its calendar closes, and never to something unfinished.
    if (compact) return send(half || checkRange(draft, rules) || unread.start || unread.end ? sent : draft)
    // Closing the calendar half way brings the last complete range back.
    if (sent.start && checkRange(draft, rules)) send(sent)
    else send(draft, unread)
  }
  function finish(next: RangeDraft) {
    setOpen(null)
    setTouched(true)
    send(next)
  }
  function pick(day: Day) {
    const next = pickDay(draft, day, picking)
    if (picking === "end" && next.end) return finish(next)
    setDraft(next)
    setPointed(null)
    setHalf(!next.end)
    setPicking("end")
  }

  /** While the end is chosen, a day also has to fit the start. */
  function why(day: Day) {
    if (picking === "start" || !draft.start) return
    const problem = checkRange(inOrder(draft.start, day), { maxDays, unavailable })
    if (problem?.kind === "long") return t.long(t.days(problem.days), t.days(maxDays ?? 0))
    if (problem?.kind === "taken") return t.taken(writeDay(problem.day, locale, { day: "numeric", month: "long" }), problem.reason)
  }

  const problem = checkRange(draft, rules)
  const readable = !unread.start && !unread.end
  const complete = !!draft.start && !problem && readable
  const show = !typing && (compact ? !!open : !open) && !!problem && readable && ((touched && !compact) || problem.kind === "order" || problem.kind === "long" || problem.kind === "taken")
  const text = !problem ? ""
    : problem.kind === "start" ? t.chooseStart
    : problem.kind === "end" ? t.chooseEnd
    : problem.kind === "order" ? t.order
    : problem.kind === "long" ? t.long(t.days(problem.days), t.days(maxDays ?? 0))
    : t.taken(writeDay(problem.day, locale, { day: "numeric", month: "long" }), problem.reason)
  const length = complete ? (draft.end && draft.start ? t.days(countDays(draft.start, draft.end)) : t.noEnd) : ""

  const trouble = (error || show) && (
    <div id={`${id}-message`} className={cn("flex flex-wrap items-center gap-x-3 gap-y-2 text-sm leading-5 text-destructive", compact && open ? "mb-3" : "mt-2")}>
      <p className="flex min-w-0 gap-1.5"><CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 stroke-[1.75]" /><span className="min-w-0">{show ? text : error}</span></p>
      {show && problem && "fix" in problem && problem.fix.end && (
        <Button variant="secondary" size="sm" onClick={() => (compact ? finish(problem.fix) : send(problem.fix))}>{problem.kind === "order" ? t.swap : t.shorten(writeDay(problem.fix.end, locale))}</Button>
      )}
    </div>
  )

  const preview = picking === "end" && draft.start && !draft.end && pointed && !unavailable?.(pointed) && !why(pointed) ? inOrder(draft.start, pointed) : draft
  const side = (which: "start" | "end") => (
    <DateBox
      {...{ locale, min, max, today, order, words, readOnly }}
      messages={t}
      unavailable={unavailable}
      disabled={disabled}
      required={required && (which === "start" || !openEnd)}
      aria-label={t[which]}
      placeholder={which === "end" && openEnd ? t.noEnd : t[which]}
      aria-describedby={hint || error ? `${id}-message` : undefined}
      value={draft[which]}
      version={version}
      onValueChange={(day, details) => {
        const next = { ...draft, [which]: day }, bad = { ...unread, [which]: !day && !details.empty }
        if (!compact) return send(next, bad)
        setDraft(next)
        setHalf(false)
        setUnread(bad)
        if (day) setSeen(day)
      }}
      onFocus={() => { setTyping(true); if (compact) setPicking(which) }}
      onBlur={() => { setTyping(false); if (which === "end") setTouched(true) }}
      onOpenCalendar={() => (compact ? first.current?.focus() : toggle(which, true))}
      onKeyDown={(event) => {
        if (!compact || event.key !== "Enter") return
        if (!problem && readable) {
          event.preventDefault()
          finish(draft)
        } else setTyping(false)
      }}
      compact={compact}
      className="opacity-100"
      leaf={compact ? undefined : (shown, sure) => (
        <CalendarPopup
          open={open === which}
          onOpenChange={(next) => toggle(which, next)}
          title={t.calendar}
          first={first}
          trigger={<LeafKey day={shown} sure={sure} locale={locale} disabled={disabled || readOnly} label={`${t[which]}, ${t.open}`} />}
        >
          {calendar()}
        </CalendarPopup>
      )}
    />
  )

  const calendar = () => (
    <div className="flex flex-col gap-4 sm:flex-row sm:gap-5">
      {presets.length > 0 && (
        <div role="group" aria-label={t.presets} className="grid grid-cols-2 content-start gap-x-2 gap-y-2.5 sm:w-36 sm:grid-cols-1">
          {[...(compact && !required ? [{ label: t.any, ...blank }] : []), ...presets].map((preset) => {
            const chosen = same(preset, draft) && readable
            const off = !!preset.start && ((!!min && preset.start < min) || (!!max && (preset.end ?? preset.start) > max) || !!checkRange(preset, rules))
            return (
              <button
                key={preset.label}
                type="button"
                aria-pressed={chosen}
                disabled={off}
                onClick={() => finish({ start: preset.start, end: preset.end })}
                className={cn(
                  "min-h-9 rounded-lg border px-3 py-1.5 text-start text-sm leading-5 font-medium [overflow-wrap:anywhere] transition-[translate,box-shadow] duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none pointer-coarse:min-h-11",
                  "disabled:translate-y-[2px] disabled:border-dashed disabled:text-muted-foreground disabled:shadow-none",
                  chosen
                    ? "translate-y-[2px] border-[color-mix(in_oklab,var(--primary)_72%,black)] bg-primary text-primary-foreground shadow-[0_1px_0_color-mix(in_oklab,var(--primary)_72%,black)] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:forced-color-adjust-none"
                    : "border-input bg-background text-foreground shadow-[0_3px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] hover:border-foreground/60 active:translate-y-[2px] active:shadow-[0_1px_0_color-mix(in_oklab,var(--input)_55%,var(--background))]"
                )}
              >
                {preset.label}
              </button>
            )
          })}
        </div>
      )}
      <div className="min-w-0">
        {compact && <div className="mb-3 grid grid-cols-2 items-start gap-2">{side("start")}{side("end")}</div>}
        {compact && trouble}
        <CalendarGrid
          key={seen}
          show={seen}
          {...{ locale, min, max, today, firstDay, first }}
          messages={t}
          months={roomy ? 2 : 1}
          unavailable={unavailable}
          unreachable={unavailable || maxDays ? why : undefined}
          start={preview.start}
          end={preview.end}
          onPick={pick}
          onPoint={setPointed}
        />
        <div className="mt-2 flex min-h-10 flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <p role="status" className="text-sm font-medium">{preview.start && preview.end ? t.days(countDays(preview.start, preview.end)) : picking === "end" ? t.chooseEnd : t.chooseStart}</p>
          {openEnd && draft.start && <Button variant="secondary" size="sm" onClick={() => finish({ start: draft.start, end: null })}>{t.noEnd}</Button>}
          {compact && !required && !presets.length && draft.start && <Button variant="secondary" size="sm" onClick={() => finish(blank)}>{t.any}</Button>}
        </div>
      </div>
    </div>
  )

  // The control keeps the range that counts while another one is being chosen.
  const near = (day: Day) => writeDay(day, locale, { day: "numeric", month: "short", year: [sent.start, sent.end ?? sent.start].every((one) => one?.slice(0, 4) === now.slice(0, 4)) ? undefined : "numeric" })
  const said = !sent.start ? t.any
    : presets.find((preset) => same(preset, sent))?.label ?? (!sent.end ? t.since(near(sent.start)) : sent.end === sent.start ? near(sent.start) : t.between(near(sent.start), near(sent.end), t.days(countDays(sent.start, sent.end))))
  const rail = cn("rounded-full transition-colors duration-150 motion-reduce:transition-none", complete ? "bg-primary" : "bg-border")
  return (
    <fieldset {...props} disabled={disabled} aria-invalid={error || show ? true : undefined} className={cn("@container min-w-0", disabled && "opacity-60", className)}>
      <legend id={`${id}-label`} className="mb-2 text-sm leading-5 font-medium text-foreground">{label}</legend>
      {compact ? (
        <CalendarPopup
          open={!!open}
          onOpenChange={(next) => toggle("start", next)}
          title={t.calendar}
          first={first}
          trigger={
            <button
              type="button"
              disabled={disabled || readOnly}
              aria-labelledby={`${id}-label ${id}-value`}
              aria-describedby={hint || error ? `${id}-message` : undefined}
              className="flex h-10 w-full min-w-0 items-center justify-between gap-2 rounded-lg border border-input bg-background px-3 text-start text-base text-foreground transition-colors duration-100 outline-none select-none hover:border-foreground/60 focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring aria-expanded:border-ring aria-expanded:ring-1 aria-expanded:ring-ring sm:pointer-fine:text-sm pointer-coarse:h-11"
            >
              <span id={`${id}-value`} className="min-w-0 truncate tabular-nums">{said}</span>
              <CalendarDays aria-hidden className="size-4 shrink-0 stroke-[1.75] text-muted-foreground" />
            </button>
          }
        >
          {calendar()}
        </CalendarPopup>
      ) : (
      <div className="grid @min-[37rem]:grid-cols-[minmax(0,1fr)_7rem_minmax(0,1fr)]">
        {side("start")}
        {/* The rail between the two pages is as real as the pages: it says how long the time is. */}
        <div className="flex h-9 gap-2 @min-[37rem]:mx-2 @min-[37rem]:h-14 @min-[37rem]:items-center">
          <span aria-hidden className="flex w-14 shrink-0 justify-center pt-0.5 @min-[37rem]:hidden"><span className={cn("w-1", rail)} /></span>
          <span aria-hidden className={cn("hidden h-1 min-w-2 flex-1 @min-[37rem]:block", rail)} />
          <span role="status" className="self-center text-sm font-medium tabular-nums @max-[37rem]:ps-1">{length}</span>
          <span aria-hidden className={cn("hidden h-1 min-w-2 flex-1 @min-[37rem]:block", rail)} />
        </div>
        {side("end")}
      </div>
      )}
      <div aria-live="polite">
        {(!compact || !open) && trouble}
      </div>
      {hint && !error && !show && <p id={`${id}-message`} className="mt-2 text-sm leading-5 text-muted-foreground">{hint}</p>}
      {startName && <input type="hidden" name={startName} value={(compact ? sent.start : complete && draft.start) || ""} />}
      {endName && <input type="hidden" name={endName} value={(compact ? sent.end : complete && draft.end) || ""} />}
    </fieldset>
  )
}
