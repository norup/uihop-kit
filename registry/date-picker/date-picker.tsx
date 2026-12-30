"use client"

import { useRef, useState } from "react"

import { CalendarGrid } from "./calendar-grid"
import { CalendarButton, CalendarPopup, DateBox, dateMessages, knownDay, LeafKey, type DateDetails, type DateTextProps } from "./date-box"
import type { Day } from "./date-reading"

// DateRange is built from the same parts.
export { CalendarGrid, type CalendarGridProps } from "./calendar-grid"
export { CalendarButton, CalendarPopup, DateBox, dateMessages, fullDate, knownDay, LeafKey, useToday, useWide, type DateDetails, type DateMessages, type DateRules, type DateTextProps } from "./date-box"
export { addDays, addMonths, currentDay, daysBetween, endOfMonth, firstWeekday, readDate, startOfMonth, writeDay, type DateOrder, type DateWords, type Day } from "./date-reading"

export type DatePickerProps = DateTextProps & {
  /** A calendar day such as "2027-01-03". `null` means empty, or not usable yet. */
  value?: Day | null
  defaultValue?: Day | null
  /** Never sends an unclear day, or one that cannot be chosen. Sends `null` instead, and `empty` tells if the field is empty. */
  onValueChange?: (day: Day | null, details: DateDetails) => void
  /** 0 is Sunday. By default the habit of the locale. */
  firstDay?: number
  /** `compact` is as high as Input and Select, for a row of filters. */
  size?: "default" | "compact"
}

/** Type a date in your own way, or press the calendar page to pick one. The page shows the day that was understood. */
export function DatePicker({ value, defaultValue = null, onValueChange, firstDay, size = "default", ...props }: DatePickerProps) {
  const { locale = "en", min, max, unavailable, today, disabled, readOnly } = props
  const messages = { ...dateMessages, ...props.messages }
  const [own, setOwn] = useState(defaultValue)
  const day = knownDay(value === undefined ? own : value)
  const [open, setOpen] = useState(false)
  const first = useRef<HTMLButtonElement>(null)

  function change(next: Day | null, details: DateDetails = { empty: !next }) {
    setOwn(next)
    onValueChange?.(next, details)
  }

  return (
    <DateBox
      {...props}
      value={day}
      compact={size === "compact"}
      onValueChange={change}
      onOpenCalendar={() => setOpen(true)}
      leaf={(shown, sure) => (
        <CalendarPopup
          open={open}
          onOpenChange={setOpen}
          title={messages.calendar}
          first={first}
          trigger={size === "compact" ? <CalendarButton disabled={disabled || readOnly} label={messages.open} /> : <LeafKey day={shown} sure={sure} locale={locale} disabled={disabled || readOnly} label={messages.open} />}
        >
          <CalendarGrid {...{ locale, min, max, unavailable, today, firstDay, messages, first }} start={day} end={day} onPick={(next) => { change(next); setOpen(false) }} />
        </CalendarPopup>
      )}
    />
  )
}
