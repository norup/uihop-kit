"use client"

import type { ComponentProps, ReactNode } from "react"
import { Field as BaseField } from "@base-ui/react/field"
import { CircleAlert } from "lucide-react"

import { cn } from "@/lib/utils"

export type FieldProps = Omit<ComponentProps<"div">, "children"> & {
  label: ReactNode
  /** Help that is useful before typing. An error takes its place, so the form does not jump. */
  hint?: ReactNode
  /** What is wrong and what to do next. Any value marks the control as invalid. */
  error?: ReactNode
  /** Disables the control inside. */
  disabled?: boolean
  /** One Input, Textarea or Select. */
  children: ReactNode
}

/** Connects a label, a hint and an error to the control inside it. */
export function Field({ label, hint, error, disabled, className, children, ...props }: FieldProps) {
  return (
    <BaseField.Root {...props} disabled={disabled} invalid={Boolean(error)} className={cn("flex min-w-0 flex-col items-stretch", className)}>
      <BaseField.Label className="mb-2 self-start text-sm leading-5 font-medium text-foreground data-disabled:opacity-60">{label}</BaseField.Label>
      {children}
      {/* This box is always in the page, so screen readers announce an error that appears later. */}
      <div aria-live="polite">
        {error && (
          <BaseField.Error match className="mt-2 flex gap-1.5 text-sm leading-5 text-destructive">
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 stroke-[1.75]" />
            <span className="min-w-0">{error}</span>
          </BaseField.Error>
        )}
      </div>
      {hint && !error && <BaseField.Description className="mt-2 text-sm leading-5 text-muted-foreground">{hint}</BaseField.Description>}
    </BaseField.Root>
  )
}
