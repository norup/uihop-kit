"use client"

import { useRef, useState, type ComponentProps } from "react"

import { cn } from "@/lib/utils"

export type CodeInputProps = Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type" | "maxLength" | "size"> & {
  length?: number
  /** Digits only. Leave it out to let the component keep the value. */
  value?: string
  onValueChange?: (code: string) => void
  /** Called once each time the last digit is filled in. */
  onComplete?: (code: string) => void
}

/** Arabic, Persian, Hindi, Bengali and full-width keyboards have their own digits. */
const latin = (text: string) => text.normalize("NFKC").replace(/[٠-٩۰-۹०-९০-৯]/g, (digit) => String((digit.charCodeAt(0) & 15) - (digit < "\u0900" ? 0 : 6)))

/** A one-time code. One real input lies over the keys, so paste, autofill and screen readers just work. */
export function CodeInput({ length = 6, value, onValueChange, onComplete, className, disabled, onFocus, onBlur, onSelect, ...props }: CodeInputProps) {
  const input = useRef<HTMLInputElement>(null)
  const [own, setOwn] = useState("")
  const [focused, setFocused] = useState(false)
  const code = value ?? own

  function change(text: string) {
    const next = latin(text).replace(/\D/g, "").slice(0, length)
    if (next === code) return
    setOwn(next)
    onValueChange?.(next)
    if (next.length === length) onComplete?.(next)
  }

  return (
    <div className={cn("group/code relative w-full", disabled && "opacity-60", className)}>
      <div aria-hidden className="flex gap-1.5 pb-[5px] sm:gap-2">
        {Array.from({ length }, (_, i) => {
          const filled = i < code.length
          const next = focused && (i === code.length || (i === length - 1 && code.length === length))
          return (
            <span
              key={i}
              className={cn(
                "grid h-14 max-w-12 min-w-0 flex-1 place-items-center rounded-lg border border-input bg-background text-2xl font-medium text-foreground tabular-nums transition-[translate,box-shadow,border-color] duration-100 motion-reduce:transition-none",
                "shadow-[0_5px_0_color-mix(in_oklab,var(--input)_55%,var(--background))]",
                // A typed key stays down.
                filled && "translate-y-[3px] bg-muted shadow-[0_2px_0_color-mix(in_oklab,var(--input)_55%,var(--background))]",
                next && "border-ring ring-1 ring-ring",
                "group-has-[input[aria-invalid=true]]/code:border-destructive"
              )}
            >
              {code[i]}
            </span>
          )
        })}
      </div>
      <input
        ref={input}
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label={`Code, ${length} digits`}
        spellCheck={false}
        {...props}
        type="text"
        disabled={disabled}
        value={code}
        onChange={(event) => change(event.target.value)}
        onFocus={(event) => { setFocused(true); onFocus?.(event) }}
        onBlur={(event) => { setFocused(false); onBlur?.(event) }}
        onSelect={(event) => {
          // Typing always continues after the last digit. Selecting everything still works.
          const el = event.currentTarget
          if (el.selectionStart === el.selectionEnd && el.selectionStart !== el.value.length) el.setSelectionRange(el.value.length, el.value.length)
          onSelect?.(event)
        }}
        // 16px or more keeps phones from zooming in.
        className="absolute inset-0 h-full w-full cursor-text bg-transparent text-base text-transparent caret-transparent outline-none selection:bg-transparent disabled:cursor-default"
      />
    </div>
  )
}
