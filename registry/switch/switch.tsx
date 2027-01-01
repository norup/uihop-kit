"use client"

import { useId, type ComponentProps, type ReactNode } from "react"

import { cn } from "@/lib/utils"

export type SwitchProps = Omit<ComponentProps<"input">, "type" | "size" | "role"> & {
  /** Text on the left. Without it, pass `aria-label`. */
  label?: ReactNode
  description?: ReactNode
  onCheckedChange?: (checked: boolean) => void
}

/** For a setting that applies at once. `className` goes to the wrapper, every other prop goes to the native input. */
export function Switch({ label, description, onCheckedChange, onChange, id, className, "aria-describedby": describedBy, ...props }: SwitchProps) {
  const ownId = useId()
  const inputId = id ?? ownId

  const control = (
    <input
      {...props}
      id={inputId}
      type="checkbox"
      role="switch"
      aria-describedby={cn(describedBy, description != null && `${inputId}-description`) || undefined}
      onChange={(event) => {
        onChange?.(event)
        onCheckedChange?.(event.currentTarget.checked)
      }}
      className={cn(
        "relative inline-block h-6 w-10 shrink-0 cursor-pointer appearance-none rounded-full border border-input bg-muted transition-colors duration-150 after:absolute after:-inset-2.5",
        "before:absolute before:top-[3px] before:left-[3px] before:size-4 before:rounded-full before:bg-muted-foreground before:transition before:duration-150 motion-reduce:before:transition-none",
        "checked:border-[color-mix(in_oklab,var(--primary)_72%,black)] checked:bg-primary checked:before:translate-x-4 checked:before:bg-primary-foreground forced-colors:before:bg-[CanvasText]!",
        "hover:border-foreground/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
        label == null && className
      )}
    />
  )
  if (label == null) return control
  return (
    <div className={cn("flex items-start justify-between gap-4", className)}>
      <div className="min-w-0 text-sm leading-6">
        <label htmlFor={inputId} className={cn("font-medium text-foreground", props.disabled ? "opacity-60" : "cursor-pointer")}>{label}</label>
        {description != null && <p id={`${inputId}-description`} className="text-[13px] leading-5 text-muted-foreground">{description}</p>}
      </div>
      {control}
    </div>
  )
}
