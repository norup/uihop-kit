"use client"

import { useEffect, useId, useRef, useState, type ComponentProps } from "react"
import { Field } from "@base-ui/react/field"
import { flushSync } from "react-dom"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const english = {
  min: (amount: string) => `At least ${amount}`,
  max: (amount: string) => `At most ${amount}`,
  range: (min: string, max: string) => `From ${min} to ${max}`,
  readAs: (amount: string) => `Read as ${amount}`,
  which: "Which amount do you mean?",
  unreadable: "Enter an amount, such as 310 or 310.50",
}

export type MoneyInputProps = Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type" | "size" | "min" | "max"> & {
  /** ISO 4217 code, such as "EUR". */
  currency: string
  locale?: string
  /** The amount in major units, such as 68.5 for €68.50. `null` means empty, or not usable yet. */
  value?: number | null
  defaultValue?: number | null
  /** Never sends an unclear amount or one outside the limits. Sends `null` instead. */
  onValueChange?: (value: number | null) => void
  min?: number
  max?: number
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
}

/** Arabic, Persian, Hindi and Bengali write their own digits and marks. Hidden direction signs go away. */
const latin = (text: string) => text.replace(/\p{Cf}/gu, "").replace(/[٠-٩۰-۹०-९০-৯]/g, (digit) => String((digit.charCodeAt(0) & 15) - (digit < "\u0900" ? 0 : 6))).replace(/٫/g, ".").replace(/٬/g, ",")

/**
 * Reads a typed or pasted amount. Returns no amounts when it cannot be read, and two when it is unclear:
 * "12.345" is twelve thousand on a German invoice and twelve and a bit in English.
 */
export function parseMoney(text: string, locale = "en", currency = "EUR"): number[] {
  const style = { style: "currency", currency } as const
  const digits = new Intl.NumberFormat(locale, style).resolvedOptions().maximumFractionDigits ?? 2
  // "310,-" and "310.–" are whole amounts in many countries, not negative ones.
  let s = latin(text).trim().replace(/([.,])\s*[-−–—]{1,2}$/, "$1")
  const negative = /^\(.*\)$/.test(s) || /^\D*[-−–]/.test(s) || /[-−–]$/.test(s)
  for (const currencyDisplay of ["code", "symbol", "narrowSymbol"] as const) {
    const mark = new Intl.NumberFormat(locale, { ...style, currencyDisplay }).formatToParts(1).find((p) => p.type === "currency")?.value.replace(/\p{Cf}/gu, "")
    if (mark) s = s.replace(mark, "").replace(mark.toLowerCase(), "")
  }
  s = s.replace(/^\(|\)$/g, "").replace(/^\s*[-−–+]|[-−–]\s*$/g, "").replace(/[\s'’]/g, "").replace(/[.,]$/, "")
  if (!/^[\d.,]*\d$/.test(s)) return []

  const factor = 10 ** digits
  const sign = (n: string) => ((negative ? -1 : 1) * Math.round(Number(n) * factor)) / factor + 0
  const at = Math.max(s.lastIndexOf("."), s.lastIndexOf(","))
  if (at < 0) return [sign(s)]
  const mark = s.charAt(at)
  const after = s.length - at - 1
  const whole = s.slice(0, at).replace(/[.,]/g, "")
  const asDecimal = sign(`${whole || 0}.${s.slice(at + 1)}`)
  const asThousands = sign(s.replace(/[.,]/g, ""))
  if (s.split(mark).length > 2) return /^\d{1,3}([.,]\d{3})+$/.test(s) ? [asThousands] : []
  const parts = new Intl.NumberFormat(locale).formatToParts(12345.6).map((p) => ({ ...p, value: latin(p.value) }))
  // "1,2005" is a half-edited amount, not one and a bit.
  if (after > 3 && mark !== parts.find((p) => p.type === "decimal")?.value) return []
  if (/[.,]/.test(s.slice(0, at)) || after !== 3 || digits === 3 || !/^[1-9]\d{0,2}$/.test(whole)) return [asDecimal]
  // One mark with three digits after it. In the reader's own style it separates thousands. Otherwise, ask.
  const group = parts.find((p) => p.type === "group")?.value
  return mark === group ? [asThousands] : [asThousands, asDecimal]
}

/** An amount with its currency always in view. Reads both 1.240,50 and 1,240.50, and asks when it is unclear. */
export function MoneyInput({ currency, locale = "en", value, defaultValue = null, onValueChange, min, max, messages, className, disabled, readOnly, name, onFocus, onBlur, ...props }: MoneyInputProps) {
  const t = { ...english, ...messages }
  const messageId = useId()
  const input = useRef<HTMLInputElement>(null)
  const style = new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol" })
  const digits = style.resolvedOptions().maximumFractionDigits ?? 2
  const symbol = style.formatToParts(1).find((p) => p.type === "currency")?.value ?? currency
  const write = (n: number, useGrouping = true, minimumFractionDigits = digits) => new Intl.NumberFormat(locale, { useGrouping, minimumFractionDigits, maximumFractionDigits: digits }).format(n)
  const say = (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol", minimumFractionDigits: Number.isInteger(n) ? 0 : digits }).format(n)

  const first = value === undefined ? defaultValue : value
  const [text, setText] = useState(first == null ? "" : write(first, false, 0))
  const [sent, setSent] = useState(first)
  const [focused, setFocused] = useState(false)
  const [pasted, setPasted] = useState(false)

  // A new amount from the parent replaces the text. Our own amount coming back does not.
  if (value !== undefined && !Object.is(value, sent)) {
    setSent(value)
    setText(value == null ? "" : write(value, false, 0))
  }

  function read(raw: string) {
    if (!raw.trim()) return { amount: null, problem: "", choices: [] as number[] }
    const found = parseMoney(raw, locale, currency)
    const inside = found.filter((n) => (min == null || n >= min) && (max == null || n <= max))
    // If only one reading is allowed here, the limits already answer the question.
    if (inside.length === 1) return { amount: inside[0] ?? null, problem: "", choices: [] }
    if (inside.length > 1) return { amount: null, problem: t.which, choices: inside }
    const problem = !found.length ? t.unreadable : min != null && (found[0] ?? 0) < min ? t.min(say(min)) : t.max(say(max ?? 0))
    return { amount: null, problem, choices: [] }
  }
  const { amount, problem, choices } = read(text)

  function change(raw: string) {
    setText(raw)
    const next = read(raw).amount
    if (next === sent) return
    setSent(next)
    onValueChange?.(next)
  }
  useEffect(() => input.current?.setCustomValidity(problem), [problem])

  const plain = text.replace(/[.,]$/, "").trim()
  const rewritten = amount != null && ![true, false].some((g) => [0, digits].some((d) => write(amount, g, d) === plain))
  const showProblem = !!problem && (!focused || pasted)
  const asking = showProblem && choices.length > 0
  const limits = min != null && max != null ? t.range(say(min), say(max)) : min != null ? t.min(say(min)) : max != null ? t.max(say(max)) : ""
  const message = showProblem ? problem : rewritten ? t.readAs(style.format(amount)) : limits

  return (
    <div className={cn("w-full min-w-0", disabled && "opacity-60", className)}>
      <div
        onMouseDown={(event) => {
          if (event.target === input.current) return
          event.preventDefault()
          input.current?.focus()
        }}
        className={cn(
          "flex h-14 w-full min-w-0 cursor-text items-center overflow-hidden rounded-lg border border-input bg-background text-foreground hover:border-foreground/60 has-[input:focus]:border-ring has-[input:focus]:ring-1 has-[input:focus]:ring-ring has-[input[readonly]]:bg-muted",
          showProblem && !asking && "border-destructive has-[input:focus]:border-destructive has-[input:focus]:ring-destructive",
          !asking && "has-[input[aria-invalid=true]]:border-destructive has-[input[aria-invalid=true]:focus]:ring-destructive"
        )}
      >
        <span aria-hidden className="grid h-full min-w-14 shrink-0 place-items-center border-e border-input bg-muted px-3 text-2xl font-medium">{symbol}</span>
        <Field.Control
          {...(props as Field.Control.Props)}
          ref={input}
          type="text"
          inputMode={min != null && min >= 0 ? "decimal" : "text"}
          autoComplete="off"
          spellCheck={false}
          {...(showProblem && { "aria-invalid": true, "aria-errormessage": messageId })}
          disabled={disabled}
          readOnly={readOnly}
          value={!focused && amount != null ? write(amount) : text}
          onChange={(event) => {
            setPasted((event.nativeEvent as InputEvent).inputType === "insertFromPaste")
            change(event.currentTarget.value)
          }}
          onFocus={(event) => {
            // Swap to the plain amount before the browser selects or places the caret, so typing replaces it.
            flushSync(() => {
              setFocused(true)
              if (amount != null) setText(write(amount, false, 0))
            })
            event.currentTarget.select()
            onFocus?.(event as never)
          }}
          onBlur={(event) => { setFocused(false); setPasted(false); onBlur?.(event as never) }}
          className="h-full w-full min-w-0 flex-1 bg-transparent px-3.5 text-2xl font-medium tracking-[-0.01em] tabular-nums outline-none"
        />
        {symbol !== currency && <span className="shrink-0 pe-4 text-sm font-medium text-muted-foreground">{currency}</span>}
      </div>
      <p id={messageId} aria-live="polite" className={cn("text-sm leading-5", message && "mt-1.5", asking ? "font-medium text-foreground" : showProblem ? "text-destructive" : "text-muted-foreground")}>{message}</p>
      {asking && (
        <div className="mt-2 flex flex-wrap gap-2">
          {choices.map((n) => (
            <Button key={n} variant="secondary" disabled={disabled || readOnly} onMouseDown={(event) => event.preventDefault()} onClick={() => { setPasted(false); change(write(n, false, 0)); input.current?.focus() }}>
              {style.format(n)}
            </Button>
          ))}
        </div>
      )}
      {name && <input type="hidden" name={name} value={amount ?? ""} disabled={disabled} />}
    </div>
  )
}
