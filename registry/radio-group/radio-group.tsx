"use client"

import { useId, type ComponentProps, type ReactNode } from "react"
import { CircleAlert } from "lucide-react"

import { cn } from "@/lib/utils"

export type RadioGroupOption = {
  value: string
  label: ReactNode
  /** A short fact next to the label, such as a time. */
  detail?: ReactNode
  /** Say why in `detail`, such as "Booked". */
  disabled?: boolean
}

export type RadioGroupProps = Omit<ComponentProps<"fieldset">, "onChange" | "defaultValue" | "children" | "name"> & {
  label: ReactNode
  hint?: ReactNode
  /** What to do next, for example "Choose a time to continue." */
  error?: ReactNode
  options: readonly RadioGroupOption[]
  /** Sends the chosen value with a form. */
  name?: string
  /** The chosen value when you control it. `null` means nothing is chosen. */
  value?: string | null
  defaultValue?: string
  onValueChange?: (value: string) => void
  required?: boolean
  /** `keys` for two to four short labels. `list` for longer ones. */
  layout?: "keys" | "list"
}

const keyStyle =
  "grid min-h-14 place-items-center rounded-lg border border-input bg-background px-1 py-1.5 text-center text-foreground transition-[translate,box-shadow,background-color] duration-100 motion-reduce:transition-none " +
  "shadow-[0_5px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] hover:border-foreground/60 active:translate-y-[3px] active:shadow-[0_2px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] " +
  "has-checked:translate-y-[3px] has-checked:border-[color-mix(in_oklab,var(--primary)_72%,black)] has-checked:bg-primary has-checked:text-primary-foreground has-checked:shadow-[0_2px_0_color-mix(in_oklab,var(--primary)_72%,black)] " +
  "forced-colors:has-checked:bg-[Highlight] forced-colors:has-checked:text-[HighlightText] forced-colors:has-checked:forced-color-adjust-none " +
  "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring " +
  // A key that cannot be pressed has no height.
  "has-disabled:translate-y-[3px] has-disabled:border-dashed has-disabled:bg-transparent has-disabled:text-muted-foreground has-disabled:shadow-none has-disabled:hover:border-input"

const rowStyle =
  "flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-foreground hover:bg-muted has-disabled:text-muted-foreground has-disabled:hover:bg-transparent"

const dotStyle =
  "relative size-[18px] shrink-0 cursor-[inherit] appearance-none rounded-full border border-input bg-background before:absolute before:inset-1 before:rounded-full before:bg-primary-foreground forced-colors:before:bg-[CanvasText] before:opacity-0 checked:border-[color-mix(in_oklab,var(--primary)_72%,black)] checked:bg-primary checked:before:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:bg-muted"

/** One choice from a few short options. The chosen key stays down. Uses native radio buttons. */
export function RadioGroup({
  label,
  hint,
  error,
  options,
  name,
  value,
  defaultValue,
  onValueChange,
  required,
  layout = "keys",
  className,
  ...props
}: RadioGroupProps) {
  const id = useId()
  const keys = layout === "keys"
  return (
    <fieldset
      {...props}
      role="radiogroup"
      aria-invalid={error ? true : undefined}
      aria-required={required || undefined}
      aria-describedby={error || hint ? `${id}-message` : undefined}
      className={cn("min-w-0 disabled:opacity-60", className)}
    >
      <legend className="text-sm leading-5 font-medium text-foreground">{label}</legend>
      {hint && !error && (
        <p id={`${id}-message`} className="mt-1 text-sm leading-5 text-muted-foreground">
          {hint}
        </p>
      )}
      <div className={cn("mt-2", keys ? "grid grid-cols-[repeat(auto-fit,minmax(5.1rem,1fr))] gap-x-1.5 gap-y-3 rounded-xl bg-muted p-1.5 pb-2.5" : "-mx-3 grid")}>
        {options.map((option, index) => (
          <label key={option.value} className={cn("relative cursor-pointer text-sm leading-5 has-disabled:cursor-not-allowed", keys ? keyStyle : rowStyle)}>
            <input
              type="radio"
              name={name ?? id}
              value={option.value}
              required={required}
              disabled={option.disabled}
              aria-labelledby={`${id}-${index}-label${option.detail != null ? ` ${id}-${index}-detail` : ""}`}
              {...(value === undefined ? { defaultChecked: option.value === defaultValue } : { checked: option.value === value })}
              onChange={() => onValueChange?.(option.value)}
              className={keys ? "absolute inset-0 size-full cursor-[inherit] appearance-none outline-none" : dotStyle}
            />
            <span className={cn("min-w-0", keys ? "pointer-events-none grid" : "flex flex-1 flex-wrap items-baseline gap-x-2")}>
              <span id={`${id}-${index}-label`} className="font-medium break-words">
                {option.label}
              </span>
              {option.detail != null && (
                <span id={`${id}-${index}-detail`} className={cn("tabular-nums", keys ? cn("text-[13px]", !option.disabled && "opacity-80") : "text-muted-foreground")}>
                  {option.detail}
                </span>
              )}
            </span>
          </label>
        ))}
      </div>
      <div aria-live="polite">
        {error && (
          <p id={`${id}-message`} className="mt-2 flex gap-1.5 text-sm leading-5 text-destructive">
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 stroke-[1.75]" />
            <span className="min-w-0">{error}</span>
          </p>
        )}
      </div>
    </fieldset>
  )
}
