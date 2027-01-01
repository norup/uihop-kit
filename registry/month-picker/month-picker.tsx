"use client"

import { useId, useState, type ReactNode } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const english = { previous: "Previous year", next: "Next year" }

export type MonthPickerProps = {
  /** What the month is for, such as "Report for". */
  label: string
  /** "2027-01", or `null` when none is chosen. */
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (month: string) => void
  /** The year to open when no month is chosen. */
  defaultYear: number
  /** The first and last month that can be chosen. */
  min?: string
  max?: string
  /** Sends the month with a form. */
  name?: string
  locale?: string
  messages?: Partial<typeof english>
  className?: string
}

/** Choose a month of a year, for a report, an invoice or a card. */
export function MonthPicker({ label, value, defaultValue = null, onValueChange, defaultYear, min = "", max = "9999-12", name, locale = "en", messages, className }: MonthPickerProps) {
  const t = { ...english, ...messages }
  const id = useId()
  const [own, setOwn] = useState(defaultValue)
  const chosen = value === undefined ? own : value
  const [year, setYear] = useState(chosen ? Number(chosen.slice(0, 4)) : defaultYear)
  const [shown, setShown] = useState(chosen)
  // A new month from outside turns to its year.
  if (chosen !== shown) {
    setShown(chosen)
    if (chosen) setYear(Number(chosen.slice(0, 4)))
  }
  const write = (options: Intl.DateTimeFormatOptions, month = 0) => new Intl.DateTimeFormat(locale, { ...options, calendar: "gregory", timeZone: "UTC" }).format(Date.UTC(year, month))
  const turn = (by: number, text: string, icon: ReactNode, off: boolean) => <Button variant="ghost" size="icon" aria-label={text} title={text} disabled={off} onClick={() => setYear(year + by)} className="[&_svg]:rtl:-scale-x-100">{icon}</Button>

  return (
    <fieldset className={cn("w-full max-w-72 min-w-0 text-foreground", className)}>
      <legend className="mb-1 text-sm leading-5 font-medium">{label}</legend>
      {/* The chosen month can be in a year that is not visible. */}
      {name && <input type="hidden" name={name} value={chosen ?? ""} />}
      <div className="flex items-center justify-between">
        {turn(-1, t.previous, <ChevronLeft aria-hidden />, `${year - 1}-12` < min)}
        <span aria-live="polite" className="font-medium tabular-nums">{write({ year: "numeric" })}</span>
        {turn(1, t.next, <ChevronRight aria-hidden />, `${year + 1}-01` > max)}
      </div>
      <div className="mt-1 grid grid-cols-3 gap-1">
        {Array.from({ length: 12 }, (_, i) => {
          const month = `${year}-${String(i + 1).padStart(2, "0")}`
          return (
            <label key={month} className="relative grid h-11 cursor-pointer place-items-center rounded-lg text-sm outline-offset-2 outline-ring select-none hover:bg-muted has-checked:bg-primary has-checked:font-medium has-checked:text-primary-foreground forced-colors:has-checked:bg-[Highlight] forced-colors:has-checked:text-[HighlightText] forced-colors:has-checked:forced-color-adjust-none has-checked:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_60%,var(--foreground))] has-disabled:pointer-events-none has-disabled:text-muted-foreground has-disabled:line-through has-disabled:opacity-60 has-focus-visible:outline-2">
              <input
                type="radio" name={id} className="sr-only" checked={month === chosen} disabled={month < min || month > max} aria-label={write({ month: "long", year: "numeric" }, i)}
                onChange={() => { setOwn(month); onValueChange?.(month) }}
              />
              <span aria-hidden>{write({ month: "short" }, i)}</span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
