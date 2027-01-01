"use client"

import { useEffect, useId, useRef, useState, type ReactNode } from "react"
import { Slider as Base } from "@base-ui/react/slider"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const english = {
  range: (min: number, max: number) => `Enter a number from ${min} to ${max}`,
  whole: "Use a whole number",
}

export type SliderProps = {
  label: string
  /** The number when you control it. */
  value?: number
  defaultValue?: number
  /** Called while dragging too. It never gets a number outside the limits. */
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  /** How far one move of the slider goes. The field beside it takes numbers in between. */
  step?: number
  /** Shown after the number, such as "%". */
  unit?: string
  name?: string
  hint?: ReactNode
  disabled?: boolean
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

/** Drag for about the right value, or type the exact one. */
export function Slider({ label, value, defaultValue, onValueChange, min = 0, max = 100, step = 1, unit, name, hint, disabled, messages, className }: SliderProps) {
  const t = { ...english, ...messages }
  const id = useId()
  const [own, setOwn] = useState(defaultValue ?? min)
  const now = value ?? own
  // Text that people are typing. `null` when the field simply follows the slider.
  const [text, setText] = useState<string | null>(null)
  const [focused, setFocused] = useState(false)

  function read(raw: string) {
    const n = Number(raw.trim().replace(/^[−–]/, "-").replace(",", "."))
    if (!raw.trim() || !Number.isFinite(n) || n < min || n > max) return t.range(min, max)
    return Number.isInteger(step) && !Number.isInteger(n) ? t.whole : n
  }
  function change(next: number) {
    setOwn(next)
    if (next !== now) onValueChange?.(next)
  }
  const typed = text === null ? now : read(text)
  const problem = typeof typed === "string" && !focused ? typed : ""
  const note = problem || hint
  // A form with a number that is not allowed must not be sent.
  const field = useRef<HTMLInputElement>(null)
  const refusal = typeof typed === "string" ? typed : ""
  useEffect(() => field.current?.setCustomValidity(refusal), [refusal])

  return (
    <div className={cn("min-w-0 text-foreground", disabled && "opacity-60", className)}>
      <label htmlFor={id} className="mb-2 block w-fit text-sm leading-5 font-medium">{label}</label>
      <div className="flex flex-wrap items-center gap-x-4">
        <Base.Root className="min-w-0 flex-1 basis-32" value={now} min={min} max={max} step={step} largeStep={step * 10} disabled={disabled} onValueChange={(next) => { setText(null); change(next) }}>
          {/* The padding is half a thumb, so the thumb stays inside at both ends. */}
          <Base.Control className="flex h-11 touch-none items-center px-3 select-none">
            <Base.Track className="h-2 w-full rounded-full border border-input bg-muted">
              <Base.Indicator className="rounded-full bg-primary" />
              <Base.Thumb
                aria-label={label}
                aria-valuetext={unit ? `${now} ${unit}` : undefined}
                className={cn(
                  "h-7 w-6 rounded-md border border-input bg-background transition-shadow duration-100 before:absolute before:-inset-2 before:content-[''] motion-reduce:transition-none",
                  // A key: it goes down while it is held.
                  "-mt-0.5 shadow-[0_4px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] hover:border-foreground/60 data-dragging:mt-px data-dragging:shadow-[0_1px_0_color-mix(in_oklab,var(--input)_55%,var(--background))]",
                  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring"
                )}
              />
            </Base.Track>
          </Base.Control>
        </Base.Root>
        <Input
          ref={field}
          id={id}
          inputMode={min < 0 ? "text" : Number.isInteger(step) ? "numeric" : "decimal"}
          autoComplete="off"
          className="w-24 shrink-0 tabular-nums"
          disabled={disabled}
          end={unit}
          aria-invalid={problem ? true : undefined}
          aria-describedby={`${id}-note`}
          value={text ?? String(now)}
          onChange={(event) => {
            setText(event.currentTarget.value)
            const next = read(event.currentTarget.value)
            if (typeof next === "number") change(next)
          }}
          onFocus={(event) => { setFocused(true); event.currentTarget.select() }}
          onBlur={() => { setFocused(false); if (typeof typed === "number") setText(null) }}
        />
      </div>
      <div id={`${id}-note`} aria-live="polite" className={cn("text-sm leading-5", note && "mt-1", problem ? "text-destructive" : "text-muted-foreground")}>{note}</div>
      {name && <input type="hidden" name={name} value={typeof typed === "number" ? typed : ""} disabled={disabled} />}
    </div>
  )
}
