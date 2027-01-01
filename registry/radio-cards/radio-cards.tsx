"use client"

import { useId, type ComponentProps, type ReactNode } from "react"
import { CircleAlert } from "lucide-react"

import { cn } from "@/lib/utils"

export type RadioCardOption = {
  value: string
  title: ReactNode
  description?: ReactNode
  /** A short fact on the right, such as a price. */
  detail?: ReactNode
  /** Say why in `description`. */
  disabled?: boolean
}

export type RadioCardsProps = Omit<ComponentProps<"fieldset">, "onChange" | "defaultValue" | "children" | "name"> & {
  label: ReactNode
  hint?: ReactNode
  /** What to do next, for example "Choose a place to continue." */
  error?: ReactNode
  options: readonly RadioCardOption[]
  /** Sends the chosen value with a form. */
  name?: string
  /** The chosen value when you control it. `null` means nothing is chosen. */
  value?: string | null
  defaultValue?: string
  onValueChange?: (value: string) => void
  required?: boolean
}

/** One choice from two to five options that need an explanation. Uses native radio buttons. */
export function RadioCards({ label, hint, error, options, name, value, defaultValue, onValueChange, required, className, ...props }: RadioCardsProps) {
  const id = useId()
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
      {hint && !error && <p id={`${id}-message`} className="mt-1 text-sm leading-5 text-muted-foreground">{hint}</p>}
      <div className="mt-2 grid gap-2">
        {options.map((option, index) => (
          <label
            key={option.value}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-background px-4 py-3 transition-colors duration-100",
              "hover:border-input has-checked:border-[color-mix(in_oklab,var(--primary)_72%,black)] has-checked:bg-primary/10",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
              "has-disabled:cursor-not-allowed has-disabled:border-dashed has-disabled:hover:border-border"
            )}
          >
            <input
              type="radio"
              name={name ?? id}
              value={option.value}
              required={required}
              disabled={option.disabled}
              aria-labelledby={`${id}-${index}-title${option.detail != null ? ` ${id}-${index}-detail` : ""}`}
              aria-describedby={option.description != null ? `${id}-${index}-description` : undefined}
              {...(value === undefined ? { defaultChecked: option.value === defaultValue } : { checked: option.value === value })}
              onChange={() => onValueChange?.(option.value)}
              className="relative mt-px size-[18px] shrink-0 cursor-pointer appearance-none rounded-full border border-input bg-background outline-none before:absolute before:inset-1 before:rounded-full before:bg-primary-foreground forced-colors:before:bg-[CanvasText] before:opacity-0 checked:border-[color-mix(in_oklab,var(--primary)_72%,black)] checked:bg-primary checked:before:opacity-100 disabled:cursor-not-allowed disabled:bg-muted"
            />
            <span className="min-w-0 flex-1 text-sm leading-5">
              <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                <span id={`${id}-${index}-title`} className={cn("font-medium", option.disabled ? "text-muted-foreground" : "text-foreground")}>{option.title}</span>
                {option.detail != null && <span id={`${id}-${index}-detail`} className={cn("tabular-nums", option.disabled ? "text-muted-foreground" : "text-foreground")}>{option.detail}</span>}
              </span>
              {option.description != null && <span id={`${id}-${index}-description`} className="mt-0.5 block text-[13px] text-muted-foreground">{option.description}</span>}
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
