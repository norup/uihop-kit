"use client"

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { addDays, addMonths, currentDay, endOfMonth, firstWeekday, startOfMonth, weekdayOf, writeDay, type Day } from "@/components/ui/date-reading"
import { cn } from "@/lib/utils"
import { sortEvents, type CalendarEvent } from "./calendar-rules"
import { CalendarDays, CalendarMonth, CalendarWeek, writeSpan, type ViewProps } from "./calendar-views"

export type { CalendarEvent }

const english = {
  previousMonth: "Previous month",
  nextMonth: "Next month",
  previousWeek: "Previous week",
  nextWeek: "Next week",
  today: "Today",
  view: "View",
  month: "Month",
  week: "Week",
  allDay: "All day",
  more: (count: number) => `${count} more`,
  loading: "Loading…",
  empty: "Nothing planned",
}
export type CalendarMessages = typeof english

export type CalendarProps = {
  events: readonly CalendarEvent[]
  /** An event was chosen. Open your details here. Without it, events are plain text. */
  onChoose?: (event: CalendarEvent) => void
  /** The first and last visible day, at the start and after each turn. Load these events. */
  onRangeChange?: (first: Day, last: Day) => void
  /** While the visible days load. An empty calendar would look like free time. */
  loading?: boolean
  defaultView?: "month" | "week"
  /** The day to open at. By default today. */
  defaultDay?: Day
  /** Today where the events happen. By default the day on this device. */
  today?: Day
  /** Names, times and the first day of the week. */
  locale?: string
  messages?: Partial<CalendarMessages>
  className?: string
}

const never = () => () => {}

/** Events by month or week. In a narrow place it becomes a list of days. */
export function Calendar({ events, onChoose, onRangeChange, loading = false, defaultView = "month", defaultDay, today: fixed, locale = "en", messages, className }: CalendarProps) {
  const t = { ...english, ...messages }
  // The server does not know the day of the visitor.
  const local = useSyncExternalStore(never, () => currentDay(), () => "")
  const today = fixed ?? local
  const [view, setView] = useState(defaultView)
  const [picked, setPicked] = useState(defaultDay)
  const day = picked ?? today
  const month = view === "month"

  const startOfWeek = (one: Day) => addDays(one, -((weekdayOf(one) - firstWeekday(locale) + 7) % 7))
  const first = day && startOfWeek(month ? startOfMonth(day) : day)
  const last = day && addDays(startOfWeek(month ? endOfMonth(day) : day), 6)

  const report = useRef(onRangeChange)
  useEffect(() => { report.current = onRangeChange })
  useEffect(() => { if (first && last) report.current?.(first, last) }, [first, last])

  const placed = useMemo(() => sortEvents(events), [events])
  if (!first || !last) return <div aria-busy className={cn("min-h-[40rem]", className)} />

  // The list shows the month itself. The grid also shows the days around it.
  const from = month ? startOfMonth(day) : first, to = month ? endOfMonth(day) : last
  const shown = placed.filter((one) => one.first <= last && one.last >= first)
  const none = !shown.some((one) => one.first <= to && one.last >= from)
  const turn = (by: 1 | -1) => {
    const next = month ? addMonths(startOfMonth(day), by) : addDays(day, by * 7)
    setPicked(month && today.slice(0, 7) === next.slice(0, 7) ? today : next)
  }
  // While days load, nobody knows yet if they are free.
  const views: ViewProps = { events: shown, first, last, today, locale, messages: loading ? { ...t, empty: "" } : t, onChoose }

  return (
    <section aria-label={month ? t.month : t.week} className={cn("@container w-full min-w-0 text-foreground", className)}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 pb-4">
        <div className="me-auto min-w-0">
          <h2 aria-live="polite" className="text-xl leading-7 font-semibold tracking-[-0.025em]">
            {month ? writeDay(day, locale, { month: "long", year: "numeric" }) : writeSpan(first, last, locale, true)}
          </h2>
          <p role="status" className="min-h-5 text-sm leading-5 text-muted-foreground">{loading ? t.loading : none ? t.empty : ""}</p>
        </div>
        <div role="group" aria-label={t.view} className="flex gap-0.5 rounded-lg bg-muted p-1">
          {(["month", "week"] as const).map((one) => (
            <button
              key={one}
              type="button"
              aria-pressed={view === one}
              onClick={() => setView(one)}
              className="h-8 rounded-md px-3 text-sm font-medium text-foreground/75 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-[0_0_0_1px_var(--input)]"
            >
              {t[one]}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5 [&_svg]:rtl:-scale-x-100">
          <Button variant="secondary" size="icon" aria-label={month ? t.previousMonth : t.previousWeek} onClick={() => turn(-1)}><ChevronLeft /></Button>
          <Button variant="secondary" onClick={() => setPicked(today)}>{t.today}</Button>
          <Button variant="secondary" size="icon" aria-label={month ? t.nextMonth : t.nextWeek} onClick={() => turn(1)}><ChevronRight /></Button>
        </div>
      </div>
      <div aria-busy={loading} className={cn("transition-opacity motion-reduce:transition-none", loading && "opacity-60")}>
        {/* Both are in the page and CSS shows one, so nothing jumps while the page starts. */}
        <div className="@max-2xl:hidden">
          {month ? <CalendarMonth {...views} month={day.slice(0, 7)} onMore={(one) => { setPicked(one); setView("week") }} /> : <CalendarWeek {...views} />}
        </div>
        <div className="@2xl:hidden"><CalendarDays {...views} first={from} last={to} skipEmpty={month} /></div>
      </div>
    </section>
  )
}
