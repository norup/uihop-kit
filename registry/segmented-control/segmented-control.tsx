"use client"

import { useId, type ComponentProps, type ReactNode } from "react"

import { cn } from "@/lib/utils"

export type Segment<Value extends string> = {
  value: Value
  /** One or two words. */
  label: string
  /** A 16px icon before the label. */
  icon?: ReactNode
}

export type SegmentedControlProps<Value extends string> = Omit<ComponentProps<"div">, "onChange" | "defaultValue" | "children"> & {
  /** Says what changes, such as "View" or "Period". Read by screen readers. */
  label: string
  /** Two to four views. */
  options: readonly Segment<Value>[]
  /** The current view when you control it, for example from the address. */
  value?: Value
  defaultValue?: Value
  onValueChange?: (value: Value) => void
}

/** Switches between two to four views of the same thing, at once. The chosen key stays down. */
export function SegmentedControl<Value extends string>({ label, options, value, defaultValue = options[0]?.value, onValueChange, className, ...props }: SegmentedControlProps<Value>) {
  const name = useId()
  return (
    <div
      {...props}
      role="radiogroup"
      aria-label={label}
      // Large text or a narrow place breaks it into rows. The keys never shrink below their words.
      className={cn("flex w-fit max-w-full flex-wrap gap-x-1 gap-y-2 rounded-xl bg-muted p-1 pb-[7px] text-sm leading-5 font-medium", className)}
    >
      {options.map((option) => (
        <label
          key={option.value}
          className={cn(
            "relative flex min-h-8 max-w-full flex-auto cursor-pointer items-center justify-center gap-2 rounded-lg border border-input bg-background px-2.5 py-1 text-center text-foreground select-none pointer-coarse:min-h-11",
            "shadow-[0_3px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] transition-[translate,box-shadow,background-color] duration-100 motion-reduce:transition-none",
            "hover:border-foreground/60 active:translate-y-0.5 active:shadow-[0_1px_0_color-mix(in_oklab,var(--input)_55%,var(--background))]",
            "has-checked:translate-y-0.5 has-checked:border-[color-mix(in_oklab,var(--primary)_72%,black)] has-checked:bg-primary has-checked:text-primary-foreground forced-colors:has-checked:border-[Highlight] has-checked:shadow-[0_1px_0_color-mix(in_oklab,var(--primary)_72%,black)]",
            "has-focus-visible:z-10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
            "[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]"
          )}
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            // A view is not an answer: an empty `form` keeps it out of the form around it.
            form=""
            {...(value === undefined ? { defaultChecked: option.value === defaultValue } : { checked: option.value === value })}
            onChange={() => onValueChange?.(option.value)}
            className="absolute inset-0 size-full cursor-[inherit] appearance-none rounded-lg outline-none"
          />
          {option.icon && <span aria-hidden className="pointer-events-none flex">{option.icon}</span>}
          <span className="pointer-events-none min-w-0 [overflow-wrap:anywhere]">{option.label}</span>
        </label>
      ))}
    </div>
  )
}
