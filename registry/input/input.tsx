"use client"

import type { ComponentProps, MouseEvent, ReactNode } from "react"
import { Input as BaseInput } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

export type InputProps = ComponentProps<"input"> & {
  /** Shown inside the box before the text: an icon, a currency sign. */
  start?: ReactNode
  /** Shown inside the box after the text: a unit, a small button. */
  end?: ReactNode
}

/** A text input. `className` goes to the box, every other prop goes to the native input. */
export function Input({ start, end, className, ...props }: InputProps) {
  // Pressing a currency sign or an icon should feel like pressing the input.
  function focusInput(event: MouseEvent<HTMLDivElement>) {
    if ((event.target as Element).closest("input, button, a")) return
    event.preventDefault()
    event.currentTarget.querySelector("input")?.focus()
  }
  return (
    <div
      onMouseDown={focusInput}
      className={cn(
        "flex h-10 w-full min-w-0 cursor-text items-center gap-2 rounded-lg border border-input bg-background px-3 text-base text-foreground transition-colors duration-100 sm:pointer-fine:text-sm pointer-coarse:h-11",
        "hover:border-foreground/60 has-[input:focus]:border-ring has-[input:focus]:ring-1 has-[input:focus]:ring-ring",
        "has-[input[aria-invalid=true]]:border-destructive has-[input[aria-invalid=true]:focus]:ring-destructive",
        "has-[input:disabled]:pointer-events-none has-[input:disabled]:bg-muted has-[input:disabled]:opacity-60 has-[input[readonly]]:bg-muted",
        "[&_svg]:shrink-0 [&_svg]:stroke-[1.75] [&_svg:not([class*='size-'])]:size-4",
        className
      )}
    >
      {start != null && <span className="flex shrink-0 items-center text-muted-foreground">{start}</span>}
      <BaseInput {...props} className="h-full w-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground" />
      {end != null && <span className="flex shrink-0 items-center text-muted-foreground">{end}</span>}
    </div>
  )
}
