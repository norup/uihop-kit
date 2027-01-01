"use client"

import type { ComponentProps } from "react"
import { Field } from "@base-ui/react/field"

import { cn } from "@/lib/utils"

export type TextareaProps = ComponentProps<"textarea"> & {
  /** Grows with the text from `rows` up to 20rem, then scrolls. Older browsers keep the `rows` height. */
  autoGrow?: boolean
}

export function Textarea({ autoGrow = false, rows = 3, className, style, ...props }: TextareaProps) {
  return (
    <Field.Control
      {...(props as Field.Control.Props)}
      render={<textarea rows={rows} />}
      // One line height per row, plus the padding and the border.
      style={autoGrow ? { minHeight: `calc(${rows}lh + 1.25rem + 2px)`, ...style } : style}
      className={cn(
        "block w-full min-w-0 rounded-lg border border-input bg-background px-3 py-2.5 text-base leading-normal text-foreground transition-colors duration-100 outline-none placeholder:text-muted-foreground sm:pointer-fine:text-sm sm:leading-normal",
        "hover:border-foreground/60 focus:border-ring focus:ring-1 focus:ring-ring",
        "aria-invalid:border-destructive aria-invalid:focus:ring-destructive",
        "read-only:bg-muted disabled:pointer-events-none disabled:bg-muted disabled:opacity-60",
        autoGrow ? "field-sizing-content max-h-80 resize-none" : "resize-y",
        className
      )}
    />
  )
}
