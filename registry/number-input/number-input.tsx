"use client"

import { useEffect, useId, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react"
import { Field } from "@base-ui/react/field"
import { Minus, Plus } from "lucide-react"

import { cn } from "@/lib/utils"

const english = {
  range: (min: string, max: string) => `From ${min} to ${max}`,
  min: (min: string) => `${min} is the minimum`,
  max: (max: string) => `${max} is the maximum`,
  whole: "Use a whole number",
  step: (step: string) => `Use steps of ${step}`,
  unreadable: "Enter a number",
  decrease: "Decrease",
  increase: "Increase",
}

export type NumberInputProps = Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type" | "size" | "min" | "max" | "step"> & {
  /** The number when you control it. `null` means empty, or not usable yet. */
  value?: number | null
  defaultValue?: number | null
  /** Never sends a number outside the limits or between steps. Sends `null` instead. */
  onValueChange?: (value: number | null) => void
  min?: number
  max?: number
  step?: number
  /** Shown right after the number, such as "coats" or "m". */
  unit?: ReactNode
  locale?: string
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
}

/** Arabic, Persian, Hindi and Bengali write their own digits and marks. Hidden direction signs go away. */
const latin = (text: string) => text.replace(/\p{Cf}/gu, "").replace(/[٠-٩۰-۹०-९০-৯]/g, (digit) => String((digit.charCodeAt(0) & 15) - (digit < "\u0900" ? 0 : 6))).replace(/٫/g, ".").replace(/٬/g, ",")

/** Reads "1,5", "1.5" and "1,200". Returns null when it is not a number. */
function readNumber(text: string, locale: string) {
  let s = latin(text).replace(/[\s'’]/g, "").replace(/^[−–]/, "-")
  const dot = s.lastIndexOf("."), comma = s.lastIndexOf(",")
  const mark = dot > comma ? "." : ","
  const at = Math.max(dot, comma)
  if (at >= 0) {
    const group = new Intl.NumberFormat(locale).formatToParts(12345).find((p) => p.type === "group")?.value ?? ""
    const thousands = s.split(mark).length > 2 || (mark === latin(group) && s.length - at - 1 === 3 && Math.min(dot, comma) < 0)
    s = thousands ? s.replace(/[.,]/g, "") : `${s.slice(0, at).replace(/[.,]/g, "")}.${s.slice(at + 1)}`
  }
  return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : null
}

const key =
  "grid h-14 w-14 shrink-0 touch-manipulation place-items-center rounded-lg border border-input bg-background text-foreground outline-none select-none transition-[translate,box-shadow] duration-100 motion-reduce:transition-none " +
  "shadow-[0_5px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] hover:border-foreground/60 " +
  // A key at its limit stays down, like a typed key in CodeInput.
  "active:translate-y-[3px] active:shadow-[0_2px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] disabled:pointer-events-none disabled:translate-y-[3px] disabled:bg-muted disabled:text-muted-foreground disabled:shadow-[0_2px_0_color-mix(in_oklab,var(--input)_55%,var(--background))]"

/** A quantity between two keys. What people type stays; a limit is explained, not applied in silence. */
export function NumberInput({ value, defaultValue = null, onValueChange, min, max, step = 1, unit, locale = "en", messages, className, disabled, readOnly, name, onFocus, onBlur, onKeyDown, ...props }: NumberInputProps) {
  const t = { ...english, ...messages }
  const messageId = useId()
  const input = useRef<HTMLInputElement>(null)
  const hold = useRef<ReturnType<typeof setTimeout>>(undefined)
  const write = (n: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: 10 }).format(n)
  const first = value === undefined ? defaultValue : value
  const [text, setText] = useState(first == null ? "" : write(first))
  const [sent, setSent] = useState(first)
  const [focused, setFocused] = useState(false)

  // A new number from the parent replaces the text. Our own number coming back does not.
  if (value !== undefined && !Object.is(value, sent)) {
    setSent(value)
    setText(value == null ? "" : write(value))
  }

  const typed = readNumber(text, locale)
  const steps = typed == null ? 0 : (typed - (min ?? 0)) / step
  const problem =
    !text.trim() ? "" :
    typed == null ? t.unreadable :
    max != null && typed > max ? t.max(write(max)) :
    min != null && typed < min ? t.min(write(min)) :
    Math.abs(steps - Math.round(steps)) > 1e-6 ? (step === 1 ? t.whole : t.step(write(step))) : ""
  const limit = typed != null && typed === max ? t.max(write(max)) : typed != null && typed === min ? t.min(write(min)) : ""
  const showProblem = !!problem && (!focused || (typed != null && max != null && typed > max))
  const range = min != null && max != null ? t.range(write(min), write(max)) : ""
  const message = showProblem ? problem : limit || range

  function change(next: string) {
    setText(next)
    const n = readNumber(next, locale)
    const off = n == null ? 0 : (n - (min ?? 0)) / step
    const good = n != null && (max == null || n <= max) && (min == null || n >= min) && Math.abs(off - Math.round(off)) <= 1e-6 ? n : null
    if (good === sent) return
    setSent(good)
    onValueChange?.(good)
  }

  function move(by: 1 | -1, times = 1) {
    if (disabled || readOnly) return
    const from = min ?? 0
    // From an empty box the first press gives the lowest number.
    const at = typed == null ? from - by * step : typed
    const place = (at - from) / step
    const next = from + (by > 0 ? Math.floor(place + 1e-6) + times : Math.ceil(place - 1e-6) - times) * step
    change(write(Number(Math.min(max ?? Infinity, Math.max(min ?? -Infinity, next)).toFixed(10))))
  }
  const latest = useRef(move)
  useEffect(() => { latest.current = move })
  useEffect(() => input.current?.setCustomValidity(problem), [problem])
  useEffect(() => () => clearTimeout(hold.current), [])

  function press(by: 1 | -1) {
    const again = (wait: number) => { hold.current = setTimeout(() => { latest.current(by); again(70) }, wait) }
    again(450)
  }
  const release = () => clearTimeout(hold.current)
  const stepKey = (by: 1 | -1) => (
    <button
      type="button"
      // The arrow keys do the same from the input, so Tab does not stop here.
      tabIndex={-1}
      aria-label={by > 0 ? t.increase : t.decrease}
      disabled={disabled || readOnly || (typed != null && (by > 0 ? max != null && typed >= max : min != null && typed <= min))}
      onPointerDown={(event) => { if (event.button === 0) press(by) }}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onContextMenu={(event) => event.preventDefault()}
      onClick={() => move(by)}
      className={key}
    >
      {by > 0 ? <Plus aria-hidden className="size-5" /> : <Minus aria-hidden className="size-5" />}
    </button>
  )

  return (
    <div className={cn("w-full min-w-0", disabled && "opacity-60", className)}>
      <div className="flex gap-2 pb-[5px]">
        {stepKey(-1)}
        <div
          onMouseDown={(event) => {
            if (event.target === input.current) return
            event.preventDefault()
            input.current?.focus()
          }}
          className="flex h-14 min-w-0 flex-1 cursor-text items-baseline justify-center gap-1.5 overflow-hidden rounded-lg border border-input bg-background px-3 leading-[54px] text-foreground hover:border-foreground/60 has-[input:focus]:border-ring has-[input:focus]:ring-1 has-[input:focus]:ring-ring has-[input[aria-invalid=true]]:border-destructive has-[input[aria-invalid=true]:focus]:ring-destructive has-[input[readonly]]:bg-muted"
        >
          <Field.Control
            {...(props as Field.Control.Props)}
            ref={input}
            type="text"
            role="spinbutton"
            inputMode={Number.isInteger(step) && (min ?? -1) >= 0 ? "numeric" : min != null && min >= 0 ? "decimal" : "text"}
            autoComplete="off"
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={typed ?? undefined}
            aria-valuetext={typed == null ? text || undefined : typeof unit === "string" ? `${text} ${unit}` : text}
            {...(showProblem && { "aria-invalid": true, "aria-errormessage": messageId })}
            disabled={disabled}
            readOnly={readOnly}
            value={text}
            style={{ width: `${Math.max(text.length, 1) + 0.25}ch` }}
            onChange={(event) => change(event.currentTarget.value)}
            onFocus={(event) => { setFocused(true); onFocus?.(event as never) }}
            onBlur={(event) => { setFocused(false); onBlur?.(event as never) }}
            onKeyDown={(event) => {
              onKeyDown?.(event as KeyboardEvent<HTMLInputElement> as never)
              if (event.defaultPrevented || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return
              event.preventDefault()
              move(event.key === "ArrowUp" ? 1 : -1, event.shiftKey ? 10 : 1)
            }}
            className="h-full max-w-full min-w-0 bg-transparent text-right text-2xl font-medium tabular-nums outline-none"
          />
          {unit != null && <span className="shrink-0 text-base text-muted-foreground">{unit}</span>}
        </div>
        {stepKey(1)}
      </div>
      <p id={messageId} aria-live="polite" className={cn("text-sm leading-5", message && "mt-1.5", showProblem ? "text-destructive" : "text-muted-foreground")}>{message}</p>
      {name && <input type="hidden" name={name} value={problem ? "" : (typed ?? "")} disabled={disabled} />}
    </div>
  )
}
