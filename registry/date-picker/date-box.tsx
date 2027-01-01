"use client"

import { useEffect, useId, useRef, useState, useSyncExternalStore, type ComponentProps, type ReactElement, type ReactNode, type RefObject } from "react"
import { Field } from "@base-ui/react/field"
import { CalendarDays } from "lucide-react"
import { flushSync } from "react-dom"

import { Drawer, DrawerBody, DrawerContent, DrawerTrigger } from "@/components/ui/drawer"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { currentDay, isDay, readDate, writeDay, type DateOrder, type DateWords, type Day } from "./date-reading"
import { cn } from "@/lib/utils"

export const dateMessages = {
  calendar: "Choose a date",
  /** Read by screen readers after the date on the key. */
  open: "Open the calendar",
  readAs: (day: string) => `Read as ${day}`,
  which: "Which day do you mean?",
  unreadable: (example: string) => `Enter a date, such as ${example}`,
  short: (month: string, days: number) => `${month} has ${days} days`,
  min: (day: string) => `${day} is the first day you can choose`,
  max: (day: string) => `${day} is the last day you can choose`,
  /** A day that is taken, with your reason. */
  unavailable: (day: string, reason: string) => `${day}: ${reason}`,
  today: "Today",
  previous: "Previous month",
  next: "Next month",
  previousYear: "Previous year",
  nextYear: "Next year",
  chooseMonth: (month: string) => `${month}. Choose another month`,
}
export type DateMessages = typeof dateMessages

/** What the date fields and their calendars share. */
export type DateRules = {
  /** How dates are written, and the first day of the week. Pass the customer's locale. */
  locale?: string
  /** The first and last day that can be chosen. */
  min?: Day
  max?: Day
  /** Why a day cannot be chosen, such as "Crane is booked". Return nothing for a free day. */
  unavailable?: (day: Day) => string | false | null | undefined
  /** Today in the time zone that counts for you. By default the day on this device. */
  today?: Day
}

const never = () => () => {}
/** The server does not know the day of the visitor, so it is empty until the page is alive. */
export function useToday(today?: Day) {
  const local = useSyncExternalStore(never, () => currentDay(), () => "")
  return today ?? local
}

export const fullDate = { weekday: "long", day: "numeric", month: "long", year: "numeric" } as const

const flat = "color-mix(in oklab, var(--input) 55%, var(--background))"
/** A raised key. It stays down while its calendar is open. */
const key =
  "touch-manipulation rounded-lg border border-input bg-background text-foreground outline-none select-none transition-[translate,box-shadow] duration-100 motion-reduce:transition-none " +
  "shadow-[0_5px_0_var(--flat)] hover:border-foreground/60 active:translate-y-[3px] active:shadow-[0_2px_0_var(--flat)] aria-expanded:translate-y-[3px] aria-expanded:shadow-[0_2px_0_var(--flat)] " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:translate-y-[3px] disabled:shadow-[0_2px_0_var(--flat)]"
const flatVar = { "--flat": flat } as Record<string, string>

/** One page of a calendar: the month above the day. */
function Leaf({ day, locale, sure = true }: { day: Day | null; locale: string; sure?: boolean }) {
  if (!day) return <CalendarDays aria-hidden className="m-auto size-5 stroke-[1.75]" />
  return (
    <>
      <span className={cn("block w-full truncate border-b px-0.5 text-center text-[0.6875rem] leading-[1.125rem] font-semibold", sure ? "border-[color-mix(in_oklab,var(--primary)_72%,black)] bg-primary text-primary-foreground" : "border-input bg-muted")}>
        {writeDay(day, locale, { month: "short" }).replace(/\.$/, "")}
      </span>
      <span className="grid flex-1 place-items-center text-[1.375rem] leading-none font-semibold tracking-[-0.03em] tabular-nums">{new Intl.NumberFormat(locale).format(Number(day.slice(8)))}</span>
    </>
  )
}

export type LeafKeyProps = Omit<ComponentProps<"button">, "children"> & { day: Day | null; locale: string; sure?: boolean; label: string }

/** Opens the calendar and shows the day that was understood. */
export function LeafKey({ day, locale, sure, label, className, style, ...props }: LeafKeyProps) {
  return (
    <button type="button" {...props} style={{ ...flatVar, ...style }} className={cn(key, "flex h-14 w-14 shrink-0 flex-col overflow-hidden", className)}>
      <Leaf day={day} locale={locale} sure={sure} />
      {/* The name starts with the date that is seen, so people who speak to their computer can say it. */}
      <span className="sr-only">{day && ", "}{label}</span>
    </button>
  )
}

const watch = (changed: () => void) => {
  window.addEventListener("resize", changed)
  return () => window.removeEventListener("resize", changed)
}
/** True when the window has at least this width. In rem, so large text counts too. */
export const useWide = (rem = 40) => useSyncExternalStore(watch, () => window.matchMedia(`(min-width: ${rem}rem)`).matches, () => true)

export type CalendarPopupProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  /** The key that opens it. */
  trigger: ReactElement
  /** Gets the focus when it opens. */
  first: RefObject<HTMLButtonElement | null>
  className?: string
  children: ReactNode
}

/** Beside its key on wide screens, a sheet from below on phones. */
export function CalendarPopup({ open, onOpenChange, title, trigger, first, className, children }: CalendarPopupProps) {
  if (useWide())
    return (
      <Popover open={open} onOpenChange={onOpenChange}>
        <PopoverTrigger render={trigger} />
        <PopoverContent title={title} hideTitle align="start" initialFocus={first} className={cn("w-auto", className)}>{children}</PopoverContent>
      </Popover>
    )
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerTrigger render={trigger} />
      <DrawerContent title={title} initialFocus={first}><DrawerBody>{children}</DrawerBody></DrawerContent>
    </Drawer>
  )
}

export type CalendarButtonProps = Omit<ComponentProps<"button">, "children"> & { label: string }

/** Opens the calendar from inside a compact field. */
export function CalendarButton({ label, className, ...props }: CalendarButtonProps) {
  return (
    <button type="button" {...props} className={cn("-me-2 grid h-full w-10 shrink-0 place-items-center rounded-[calc(var(--radius-lg)-1px)] text-muted-foreground outline-none focus-visible:outline-hidden hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:pointer-events-none aria-expanded:text-foreground pointer-coarse:w-11", className)}>
      <CalendarDays aria-hidden className="size-4 stroke-[1.75]" />
      <span className="sr-only">{label}</span>
    </button>
  )
}

export type DateTextProps = Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type" | "size" | "min" | "max" | "ref"> & DateRules & {
  /** Decides 03/04 for everyone. By default it asks when people who use this language write both. */
  order?: DateOrder
  /** The words it understands, such as "tomorrow". Replace any list, for example to translate it. */
  words?: Partial<DateWords>
  /** Replace any text, for example to translate it. */
  messages?: Partial<DateMessages>
}

/** Tells an empty field from one with a text that is not a usable day yet. Both send `null`. */
export type DateDetails = { empty: boolean }

type DateBoxProps = DateTextProps & {
  value: Day | null
  onValueChange: (day: Day | null, details: DateDetails) => void
  /** Another number writes the value again and drops a text that could not be used. */
  version?: number
  /** The key before the text. It gets the day that was understood, and if it can be used. */
  leaf?: (day: Day | null, sure: boolean) => ReactNode
  /** As high as Input and Select, with the key inside the box. */
  compact?: boolean
  onOpenCalendar?: () => void
}

/** The typing half: reads a date, shows how it was read, and asks when it is unclear. */
export function DateBox({ value, onValueChange, version = 0, leaf, compact = false, onOpenCalendar, locale = "en", min, max, unavailable, today: fixed, order, words, messages, className, disabled, readOnly, name, onFocus, onBlur, onKeyDown, ...props }: DateBoxProps) {
  const t = { ...dateMessages, ...messages }
  const messageId = useId()
  const input = useRef<HTMLInputElement>(null)
  // Complete dates read the same on every day, so the server may use any.
  const today = useToday(fixed) || "2000-01-01"
  const write = (day: Day | null) => (day ? writeDay(day, locale) : "")
  const [text, setText] = useState(write(value))
  const [sent, setSent] = useState(value)
  const [empty, setEmpty] = useState(!value)
  const [written, setWritten] = useState(version)
  const [focused, setFocused] = useState(false)
  const [asked, setAsked] = useState(false)

  // A new day from outside replaces the text. Our own day coming back does not.
  if (value !== sent || version !== written) {
    setSent(value)
    setWritten(version)
    setEmpty(!value)
    setText(write(value))
    setAsked(false)
  }

  function read(raw: string): { day: Day | null; shown: Day | null; problem: string; choices: Day[] } {
    if (!raw.trim()) return { day: null, shown: null, problem: "", choices: [] }
    const { days, short } = readDate(raw, { today, locale, min, max, order, words })
    const inside = days.filter((day) => (!min || day >= min) && (!max || day <= max))
    const [found = null] = inside.length ? inside : days
    // If only one reading is allowed here, the limits already answer the question.
    if (inside.length > 1) return { day: null, shown: null, problem: t.which, choices: inside }
    if (!found) return { day: null, shown: null, choices: [], problem: short ? t.short(writeDay(short.month, locale, { month: "long", year: "numeric" }), short.days) : t.unreadable(write(today)) }
    if (!inside.length) return { day: null, shown: found, choices: [], problem: min && found < min ? t.min(write(min)) : t.max(write(max ?? found)) }
    const reason = unavailable?.(found)
    return { day: reason ? null : found, shown: found, choices: [], problem: reason ? t.unavailable(write(found), reason) : "" }
  }
  const { day, shown, problem, choices } = read(text)

  function change(raw: string) {
    setText(raw)
    const next = read(raw).day
    const nothing = !raw.trim()
    if (next === sent && nothing === empty) return
    setSent(next)
    setEmpty(nothing)
    onValueChange(next, { empty: nothing })
  }
  useEffect(() => input.current?.setCustomValidity(problem), [problem])

  const showProblem = !!problem && (!focused || asked)
  const asking = showProblem && choices.length > 0
  const plain = text.trim() === write(shown)
  const say = shown ? writeDay(shown, locale, fullDate) : ""

  return (
    <div className={cn("w-full min-w-0", disabled && "opacity-60", className)}>
      <div className={cn("flex", !compact && "gap-2 pb-[5px]")}>
        {!compact && leaf?.(shown, day !== null)}
        <div
          onMouseDown={(event) => {
            if (event.target === input.current) return
            event.preventDefault()
            input.current?.focus()
          }}
          className={cn(
            "@container flex min-w-0 flex-1 cursor-text items-center overflow-hidden rounded-lg border border-input bg-background text-foreground hover:border-foreground/60 has-[input:focus]:border-ring has-[input:focus]:ring-1 has-[input:focus]:ring-ring has-[input[readonly]]:bg-muted",
            compact ? "h-10 pointer-coarse:h-11" : "h-14",
            !asking && "has-[input[aria-invalid=true]]:border-destructive has-[input[aria-invalid=true]:focus]:ring-destructive"
          )}
        >
          {compact && leaf?.(shown, day !== null)}
          <Field.Control
            {...(props as Field.Control.Props)}
            ref={input}
            type="text"
            autoComplete={props.autoComplete ?? "off"}
            spellCheck={false}
            {...(showProblem && { "aria-invalid": true, "aria-errormessage": messageId })}
            disabled={disabled}
            readOnly={readOnly}
            value={text}
            onChange={(event) => {
              const raw = event.currentTarget.value
              // A pasted date, and one with its whole year, is finished. Do not wait to ask.
              setAsked((event.nativeEvent as InputEvent).inputType === "insertFromPaste" || /\D\d{4}$/.test(raw.trim()))
              change(raw)
            }}
            onFocus={(event) => { setFocused(true); event.currentTarget.select(); onFocus?.(event as never) }}
            onBlur={(event) => {
              setFocused(false)
              if (day) setText(write(day))
              onBlur?.(event as never)
            }}
            onKeyDown={(event) => {
              onKeyDown?.(event as never)
              if (event.defaultPrevented) return
              if (event.key === "ArrowDown" && onOpenCalendar && !disabled && !readOnly) {
                event.preventDefault()
                onOpenCalendar()
              }
              // The two answers must be in the page before Tab looks for the next stop.
              if (problem && (event.key === "Enter" || event.key === "Tab")) flushSync(() => setAsked(true))
              if (event.key === "Enter" && day) setText(write(day))
            }}
            className={cn("h-full w-full min-w-0 flex-1 bg-transparent tabular-nums outline-none placeholder:font-normal placeholder:text-muted-foreground", compact ? "ps-3 pe-2 text-base sm:pointer-fine:text-sm" : "ps-3.5 pe-2 text-lg font-medium tracking-[-0.01em]")}
          />
          {/* How it was read. Once the text itself says so, only the weekday is left. */}
          {shown && (
            <span aria-hidden className="hidden max-w-1/2 shrink-0 truncate pe-3 text-sm text-muted-foreground @min-[11rem]:block">
              {writeDay(shown, locale, plain ? { weekday: "short" } : { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
            </span>
          )}
        </div>
      </div>
      <span role="status" className="sr-only">{focused && !plain && say ? t.readAs(say) : ""}</span>
      <p id={messageId} aria-live="polite" className={cn("text-sm leading-5", showProblem && "mt-1.5", asking ? "font-medium text-foreground" : "text-destructive")}>{showProblem && problem}</p>
      {asking && (
        <div className="mt-2 grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-x-2 gap-y-3 pb-[5px]">
          {choices.map((choice) => {
            const reason = unavailable?.(choice)
            return (
              <button
                key={choice}
                type="button"
                disabled={disabled || readOnly || !!reason}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => { setAsked(false); change(write(choice)); input.current?.focus() }}
                style={flatVar}
                className={cn(key, "flex min-h-14 min-w-0 items-stretch overflow-hidden text-start")}
              >
                <span className="flex w-14 shrink-0 flex-col border-e border-input"><Leaf day={choice} locale={locale} sure={!reason} /></span>
                <span className="grid min-w-0 content-center px-3 py-1.5 text-sm leading-5 [overflow-wrap:anywhere]">
                  <span className="font-medium">{writeDay(choice, locale, { day: "numeric", month: "long", year: "numeric" })}</span>
                  <span className="text-muted-foreground">{reason || writeDay(choice, locale, { weekday: "long" })}</span>
                </span>
              </button>
            )
          })}
        </div>
      )}
      {name && <input type="hidden" name={name} value={day ?? ""} disabled={disabled} />}
    </div>
  )
}

/** A string that is not a calendar day counts as empty. */
export const knownDay = (day: Day | null | undefined) => (isDay(day) ? day : null)
