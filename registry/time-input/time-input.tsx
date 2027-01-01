"use client"

import { useEffect, useId, useRef, useState, type ReactNode } from "react"

import { Input, type InputProps } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const english = {
  unreadable: "Enter a time, such as 9:30 or 2130",
  readAs: (time: string) => `Read as ${time}`,
  am: "AM",
  pm: "PM",
  switchTo: (now: string, other: string) => `${now}. Change to ${other}`,
}

export type TimeInputProps = Omit<InputProps, "type" | "value" | "defaultValue" | "onChange" | "start" | "end" | "ref"> & {
  /** 24-hour time, such as "21:30", when you control it. `null` means empty, or not usable yet. */
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  /** Shows times as 9:30 with an AM or PM key. Both styles can always be typed. */
  hour12?: boolean
  /** Whose clock this is, such as "In Bergen time". It is only a label. */
  zone?: ReactNode
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
}

/** Arabic, Persian, Hindi, Bengali and full-width keyboards have their own digits. */
const latin = (text: string) => text.normalize("NFKC").replace(/[٠-٩۰-۹०-९০-৯]/g, (digit) => String((digit.charCodeAt(0) & 15) - (digit < "\u0900" ? 0 : 6)))

/** Reads "9", "930", "9.30", "21h30" and "9:30 pm" as "HH:MM". `pm` decides only when the text does not. */
export function parseTime(text: string, pm?: boolean | null): string | null {
  const found = latin(text).trim().toLowerCase().match(/^(\d{1,2})(?:\s*[:.h]?\s*(\d{2}))?\s*h?\s*(?:([ap])\.?\s?(?:m\.?)?)?$/)
  if (!found) return null
  let hour = Number(found[1])
  const minute = Number(found[2] ?? 0)
  const half = found[3] ?? (pm == null || hour < 1 || hour > 12 ? "" : pm ? "p" : "a")
  if (hour > 23 || minute > 59 || (half === "a" && hour > 12) || (half === "p" && hour === 0)) return null
  if (half && hour <= 12) hour = (hour % 12) + (half === "p" ? 12 : 0)
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`
}

const isPm = (time: string) => Number(time.slice(0, 2)) >= 12

/** A typed time. It shows what it understood while people type, and writes it out when they leave. */
export function TimeInput({ value, defaultValue = null, onValueChange, hour12 = false, zone, messages, name, disabled, readOnly, className, onFocus, onBlur, ...props }: TimeInputProps) {
  const t = { ...english, ...messages }
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const write = (time: string) => (hour12 ? `${Number(time.slice(0, 2)) % 12 || 12}${time.slice(2)}` : time)
  const first = value === undefined ? defaultValue : value
  const [text, setText] = useState(first ? write(first) : "")
  const [pm, setPm] = useState<boolean | null>(first ? isPm(first) : null)
  const [sent, setSent] = useState(first)
  const [focused, setFocused] = useState(false)

  // A new time from the parent replaces the text. Our own time coming back does not.
  if (value !== undefined && value !== sent) {
    setSent(value)
    setText(value ? write(value) : "")
    setPm(value ? isPm(value) : null)
  }

  const time = parseTime(text, hour12 ? pm : null)
  const problem = text.trim() && !time ? t.unreadable : ""
  const showProblem = !!problem && !focused
  const half = time && hour12 ? (isPm(time) ? t.pm : t.am) : ""
  const echo = focused && time && write(time) !== text.trim() ? write(time) : ""

  function change(next: string, nextPm = pm) {
    if (!next.trim()) nextPm = null
    setText(next)
    setPm(nextPm)
    const read = parseTime(next, hour12 ? nextPm : null)
    if (read === sent) return
    setSent(read)
    onValueChange?.(read)
  }
  useEffect(() => root.current?.querySelector("input")?.setCustomValidity(problem), [problem])

  return (
    <div ref={root} className={cn("w-full min-w-0", className)}>
      <Input
        inputMode="numeric"
        autoComplete="off"
        {...props}
        {...(showProblem && { "aria-invalid": true, "aria-errormessage": `${id}-note` })}
        aria-describedby={[props["aria-describedby"], `${id}-note`].filter(Boolean).join(" ")}
        className="tabular-nums"
        disabled={disabled}
        readOnly={readOnly}
        value={text}
        onChange={(event) => change(event.currentTarget.value)}
        onFocus={(event) => { setFocused(true); onFocus?.(event) }}
        onBlur={(event) => {
          setFocused(false)
          if (time) { setText(write(time)); setPm(isPm(time)) }
          onBlur?.(event)
        }}
        end={
          <span className="flex items-center gap-2">
            {echo && <span aria-hidden className="font-medium text-foreground">{echo}</span>}
            {time && hour12 && (
              <button
                type="button"
                disabled={disabled || readOnly}
                aria-label={t.switchTo(half, isPm(time) ? t.am : t.pm)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => change(write(time), !isPm(time))}
                className="-me-1 h-7 min-w-10 rounded-[5px] border border-input bg-background px-1.5 text-xs font-medium text-foreground shadow-[0_2px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] outline-none focus-visible:outline-hidden hover:border-foreground/60 focus-visible:ring-2 focus-visible:ring-ring active:translate-y-px active:shadow-none"
              >
                {half}
              </button>
            )}
          </span>
        }
      />
      <div id={`${id}-note`} aria-live="polite" className={cn("text-sm leading-5", (showProblem || zone) && "mt-2", showProblem ? "text-destructive" : "text-muted-foreground")}>{showProblem ? problem : zone}</div>
      <span role="status" className="sr-only">{echo && t.readAs(`${echo} ${half}`.trim())}</span>
      {name && <input type="hidden" name={name} value={time ?? ""} disabled={disabled} />}
    </div>
  )
}
