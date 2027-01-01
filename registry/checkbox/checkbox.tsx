"use client"

import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from "react"
import { Check, Minus } from "lucide-react"

import { cn } from "@/lib/utils"

export type CheckboxProps = Omit<ComponentProps<"input">, "type" | "size" | "ref"> & {
  /** Text beside the box. Without it, pass `aria-label`. */
  label?: ReactNode
  description?: ReactNode
  /** Some of the rows below are ticked, but not all. Shows a dash. */
  indeterminate?: boolean
  onCheckedChange?: (checked: boolean) => void
}

/** A native checkbox. `className` goes to the wrapper, every other prop goes to the input. */
export function Checkbox({ label, description, indeterminate = false, onCheckedChange, onChange, id, className, "aria-describedby": describedBy, ...props }: CheckboxProps) {
  const ownId = useId()
  const inputId = id ?? ownId
  const input = useRef<HTMLInputElement>(null)

  // HTML has no attribute for the dash, and the browser clears it on every click. So set it after each render.
  useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate
  })

  const box = (
    <span className={cn("relative inline-grid size-[18px] shrink-0 place-items-center", label == null && className)}>
      <input
        {...props}
        ref={input}
        id={inputId}
        type="checkbox"
        aria-describedby={cn(describedBy, description != null && `${inputId}-description`) || undefined}
        onChange={(event) => {
          onChange?.(event)
          onCheckedChange?.(event.currentTarget.checked)
        }}
        className={cn(
          "peer col-start-1 row-start-1 size-full cursor-pointer appearance-none rounded-[5px] border border-input bg-background transition-colors duration-100",
          // A larger area to press than the box itself.
          "after:absolute after:-inset-2",
          "hover:border-foreground/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          "checked:border-[color-mix(in_oklab,var(--primary)_72%,black)] checked:bg-primary indeterminate:border-[color-mix(in_oklab,var(--primary)_72%,black)] indeterminate:bg-primary",
          "aria-invalid:border-destructive disabled:cursor-not-allowed disabled:opacity-50"
        )}
      />
      <Check aria-hidden className="pointer-events-none z-10 col-start-1 row-start-1 size-3.5 stroke-3 text-primary-foreground forced-colors:text-[CanvasText] opacity-0 peer-checked:not-peer-indeterminate:opacity-100" />
      <Minus aria-hidden className="pointer-events-none z-10 col-start-1 row-start-1 size-3.5 stroke-3 text-primary-foreground forced-colors:text-[CanvasText] opacity-0 peer-indeterminate:opacity-100" />
    </span>
  )
  if (label == null) return box
  return (
    <div className={cn("flex items-start gap-3", className)}>
      <span className="flex h-5 items-center">{box}</span>
      <div className="min-w-0 text-sm leading-5">
        <label htmlFor={inputId} className={cn("text-foreground", props.disabled ? "opacity-60" : "cursor-pointer")}>{label}</label>
        {description != null && <p id={`${inputId}-description`} className="mt-0.5 text-[13px] font-normal text-muted-foreground">{description}</p>}
      </div>
    </div>
  )
}
