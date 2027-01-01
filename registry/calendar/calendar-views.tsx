"use client"

import type { CSSProperties, ReactNode } from "react"

import { addDays, daysBetween, writeDay, type Day } from "@/components/ui/date-reading"
import { cn } from "@/lib/utils"
import type { CalendarMessages } from "./calendar"
import { findLanes, type CalendarEvent, type PlacedEvent } from "./calendar-rules"

export type ViewProps = {
  events: readonly PlacedEvent[]
  first: Day
  last: Day
  today: Day
  locale: string
  messages: CalendarMessages
  onChoose?: (event: CalendarEvent) => void
}

const full = { weekday: "long", day: "numeric", month: "long" } as const
const daysFrom = (first: Day, last: Day) => Array.from({ length: daysBetween(first, last) + 1 }, (_, i) => addDays(first, i))
// Browsers and servers use different spaces here, and write 11–17 or 11 – 17.
const plain = (text: string) => text.replace(/[\u00a0\u2009\u202f]/g, " ").replace(/ ?([–—]) ?/g, " $1 ")

/** "11 – 17 January 2027", in the order of the language. */
export function writeSpan(first: Day, last: Day, locale: string, year = false) {
  const format = new Intl.DateTimeFormat(locale, { day: "numeric", month: year ? "long" : "short", ...(year && { year: "numeric" }), timeZone: "UTC" })
  return plain(format.formatRange(Date.parse(first), Date.parse(last)))
}
// Making a format is slow, and a full month writes hundreds of times.
const clocks = new Map<string, Intl.DateTimeFormat>()
function writeTime(minutes: number, locale: string) {
  let clock = clocks.get(locale)
  if (!clock) clocks.set(locale, (clock = new Intl.DateTimeFormat(locale, { timeStyle: "short", timeZone: "UTC" })))
  return plain(clock.format((minutes % 1440) * 60_000))
}

/** "09:00 – 10:30", or the days of an event that goes on for days. */
function writeWhen({ first, last, whole, from, to }: PlacedEvent, locale: string, allDay: string) {
  if (whole) return first === last ? allDay : writeSpan(first, last, locale)
  if (first === last) return `${writeTime(from, locale)} – ${writeTime(to, locale)}`
  const at = (day: Day, minutes: number) => `${writeDay(day, locale, { day: "numeric", month: "short" })}, ${writeTime(minutes, locale)}`
  return `${at(first, from)} – ${at(last, to)}`
}

/** One event. What is cut off for the eye is complete for screen readers and in the tooltip of the browser. */
function EventKey({ one, view, className, style, children }: { one: PlacedEvent; view: ViewProps; className?: string; style?: CSSProperties; children: ReactNode }) {
  const { event, first, last } = one
  const when = `${first === last ? `${writeDay(first, view.locale, full)}, ` : ""}${writeWhen(one, view.locale, view.messages.allDay)}`
  const Tag = view.onChoose ? "button" : "div"
  return (
    <Tag
      {...(view.onChoose && { type: "button" as const, onClick: () => view.onChoose?.(event) })}
      title={`${event.title}, ${when}`}
      // Node and Safari do not always shorten a month or a day alike (Sept, Sep).
      suppressHydrationWarning
      style={style}
      className={cn(
        "flex flex-col justify-start overflow-hidden rounded-md text-start focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
        one.whole
          ? "bg-primary text-primary-foreground shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_60%,var(--foreground))]"
          : "border border-input bg-background text-foreground",
        view.onChoose && (one.whole ? "hover:brightness-[1.04]" : "hover:border-foreground"),
        className
      )}
    >
      <span className="sr-only" suppressHydrationWarning>{event.title}, {when}</span>
      <span aria-hidden className="block w-full min-w-0">{children}</span>
    </Tag>
  )
}

/** A bar over one or more days. Its start stands in the cell of the first visible day. */
function Bar({ one, days, lane, starts, ends, view }: { one: PlacedEvent; days: number; lane: number; starts: boolean; ends: boolean; view: ViewProps }) {
  return (
    <EventKey
      one={one}
      view={view}
      style={{ top: lane * 26, width: `calc(${days * 100}% + ${days - 1}px - ${(starts ? 4 : 0) + (ends ? 4 : 0)}px)` }}
      className={cn("absolute z-10 h-6 px-1.5 text-xs leading-6 whitespace-nowrap", starts ? "ms-1" : "rounded-s-none", !ends && "rounded-e-none")}
    >
      <span className="block truncate">{!one.whole && <span className={cn("me-1.5 text-muted-foreground tabular-nums", days === 1 && "@max-4xl:hidden")}>{writeTime(one.from, view.locale)}</span>}<span className="font-medium">{one.event.title}</span></span>
    </EventKey>
  )
}

/** Cuts the events to one week and gives each a lane. */
function barsOf(events: readonly PlacedEvent[], first: Day) {
  const last = addDays(first, 6)
  const bars = events
    .filter((one) => one.first <= last && one.last >= first)
    .map((one) => ({ one, from: Math.max(daysBetween(first, one.first), 0), to: Math.min(daysBetween(first, one.last), 6) + 1 }))
    .sort((a, b) => a.from - b.from || Number(b.one.whole) - Number(a.one.whole) || (a.one.whole ? b.to - a.to : 0))
  const lanes = findLanes(bars)
  return bars.map((bar, i) => ({ ...bar, lane: lanes[i]!.lane, starts: bar.one.first >= first, ends: bar.one.last <= last }))
}

function DayNumber({ day, view, className }: { day: Day; view: ViewProps; className?: string }) {
  return (
    <time
      dateTime={day}
      aria-current={day === view.today ? "date" : undefined}
      className={cn("grid h-6 min-w-6 place-items-center rounded-md px-1 text-sm tabular-nums", day === view.today && "bg-foreground font-semibold text-background", className)}
    >
      <span className="sr-only" suppressHydrationWarning>{writeDay(day, view.locale, full)}</span>
      <span aria-hidden>{new Intl.NumberFormat(view.locale).format(Number(day.slice(8)))}</span>
    </time>
  )
}

/** The rows that fit in a day of the month. */
const ROWS = 3

export function CalendarMonth({ month, onMore, ...view }: ViewProps & { month: string; onMore: (day: Day) => void }) {
  const weeks = daysFrom(view.first, view.last).filter((_, i) => i % 7 === 0)
  return (
    <table className="w-full table-fixed border-separate border-spacing-0 border-b border-border">
      <thead>
        <tr>{daysFrom(view.first, addDays(view.first, 6)).map((day) => <th key={day} scope="col" abbr={writeDay(day, view.locale, { weekday: "long" })} className="px-2 pb-2 text-start text-xs font-normal text-muted-foreground" suppressHydrationWarning>{writeDay(day, view.locale, { weekday: "short" })}</th>)}</tr>
      </thead>
      <tbody>
        {weeks.map((week) => {
          const bars = barsOf(view.events, week)
          return (
            <tr key={week}>
              {daysFrom(week, addDays(week, 6)).map((day, i) => {
                const here = bars.filter((bar) => bar.from <= i && bar.to > i)
                // The last row says how many are hidden, so it takes the place of one event.
                const hidden = here.filter((bar) => bar.lane >= ROWS).length
                return (
                  <td key={day} className={cn("h-34 border-t border-border p-0 align-top", i > 0 && "border-s", !day.startsWith(month) && "bg-muted/60 text-muted-foreground")}>
                    <DayNumber day={day} view={view} className="m-1 w-fit" />
                    <div className="relative h-[78px]">
                      {here.filter((bar) => bar.from === i && bar.lane < ROWS).map(({ one, from, to, ...bar }) => (
                        <Bar key={one.event.id} one={one} days={to - from} view={view} {...bar} />
                      ))}
                    </div>
                    {hidden > 0 && (
                      <button type="button" onClick={() => onMore(day)} className="mx-1 h-6 rounded-md px-1.5 text-xs font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">
                        {view.messages.more(hidden)}<span className="sr-only">, {writeDay(day, view.locale, full)}</span>
                      </button>
                    )}
                  </td>
                )
              })}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

const HOUR = 48
const columns = "grid grid-cols-[4rem_repeat(7,minmax(0,1fr))]"

export function CalendarWeek(view: ViewProps) {
  const days = daysFrom(view.first, view.last)
  // What goes over midnight stands above the hours too. Cut in two, it would look like two events.
  const above = (one: PlacedEvent) => one.whole || one.last > one.first
  const bars = barsOf(view.events.filter(above), view.first)
  const timed = view.events.filter((one) => !above(one))
  // Work hours, and more only when something is outside them.
  const open = Math.floor(Math.min(480, ...timed.map((one) => one.from)) / 60)
  const close = Math.ceil(Math.max(1080, ...timed.map((one) => Math.max(one.to, one.from + 30))) / 60)
  const hours = Array.from({ length: close - open }, (_, i) => open + i)
  return (
    <div>
      <div className={columns}>
        <span />
        {days.map((day) => (
          <div key={day} className="flex items-center gap-1 px-1 pb-2 text-xs text-muted-foreground">
            <span aria-hidden suppressHydrationWarning>{writeDay(day, view.locale, { weekday: "short" })}</span><DayNumber day={day} view={view} className={cn(day !== view.today && "text-foreground")} />
          </div>
        ))}
      </div>
      {bars.length > 0 && (
        <div role="group" aria-label={view.messages.allDay} className={cn(columns, "border-t border-border")}>
          <span aria-hidden className="py-1.5 pe-2 text-end text-xs leading-5 text-muted-foreground">{view.messages.allDay}</span>
          {days.map((day, i) => (
            <div key={day} style={{ height: (Math.max(...bars.map((bar) => bar.lane)) + 1) * 26 + 6 }} className="border-s border-border pt-1">
              <div className="relative">{bars.filter((bar) => bar.from === i).map(({ one, from, to, ...bar }) => <Bar key={one.event.id} one={one} days={to - from} view={view} {...bar} />)}</div>
            </div>
          ))}
        </div>
      )}
      <div style={{ height: hours.length * HOUR }} className={cn(columns, "relative border-y border-border")}>
        <div aria-hidden>
          {hours.map((hour, i) => (
            <div key={hour} style={{ height: HOUR }} className="pe-2 text-end text-xs leading-4 text-muted-foreground tabular-nums">
              <span className={cn("relative", i ? "-top-2" : "top-1")}>{writeTime(hour * 60, view.locale)}</span>
              {i > 0 && <span style={{ top: i * HOUR }} className="absolute start-16 end-0 h-px bg-border" />}
            </div>
          ))}
        </div>
        {days.map((day) => {
          // A very short event still needs the height of its name.
          const here = timed.filter((one) => one.first === day).map((one) => ({ one, from: one.from, to: Math.max(one.to, one.from + 30) }))
          const lanes = findLanes(here)
          return (
            <div key={day} role="group" aria-label={writeDay(day, view.locale, full)} className="relative border-s border-border">
              {here.map(({ one, from, to }, i) => {
                const { lane, of } = lanes[i]!
                const height = ((to - from) / 60) * HOUR - 2
                const showTime = height > 40 && of < 3
                return (
                  <EventKey
                    key={one.event.id}
                    one={one}
                    view={view}
                    style={{ top: (from / 60 - open) * HOUR + 1, height, insetInlineStart: `calc(${(lane / of) * 100}% + 2px)`, width: `calc(${100 / of}% - 4px)` }}
                    className={cn("absolute py-0.5 text-xs leading-4", of < 3 ? "px-1.5" : "px-1")}
                  >
                    {/* Whole lines only: the name first, then the time if there is room. */}
                    <span style={{ WebkitLineClamp: Math.max(Math.floor((height - 6) / 16) - (showTime ? 1 : 0), 1) }} className="line-clamp-1 font-medium [overflow-wrap:anywhere]">{one.event.title}</span>
                    {showTime && <span className="block truncate text-muted-foreground tabular-nums">{writeTime(one.from, view.locale)}</span>}
                  </EventKey>
                )
              })}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** For narrow places: one day under the other, with complete names. */
export function CalendarDays({ skipEmpty, ...view }: ViewProps & { skipEmpty: boolean }) {
  const { first, last, today, locale, messages, events } = view
  return (
    <ol className="border-b border-border">
      {daysFrom(first, last).map((day) => {
        const here = events.filter((one) => one.first <= day && one.last >= day).sort((a, b) => Number(b.whole) - Number(a.whole) || (a.first < day ? 0 : a.from) - (b.first < day ? 0 : b.from))
        if (!here.length && skipEmpty && day !== today) return null
        return (
          <li key={day} className="flex gap-3 border-t border-border py-3">
            <div className="w-11 shrink-0 pt-1 text-xs text-muted-foreground"><span aria-hidden className="block px-1" suppressHydrationWarning>{writeDay(day, locale, { weekday: "short" })}</span><DayNumber day={day} view={view} className={cn("mt-0.5 w-fit text-base", day !== today && "text-foreground")} /></div>
            <div className="grid min-w-0 flex-1 content-start gap-1.5">
              {here.map((one) => {
                // On its later days an event is only a reminder, so it needs one line.
                const again = one.first < day && day !== first
                return (
                  <EventKey key={one.event.id} one={one} view={view} className={cn("w-full px-3 text-sm leading-5", again ? "py-1.5" : "min-h-12 py-1.5")}>
                    <span className="block font-medium [overflow-wrap:anywhere]">{one.event.title}</span>
                    {!again && <span className={cn("block tabular-nums", !one.whole && "text-muted-foreground")} suppressHydrationWarning>{writeWhen(one, locale, messages.allDay)}</span>}
                  </EventKey>
                )
              })}
              {!here.length && <p className="pt-3 text-sm text-muted-foreground">{messages.empty}</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
