"use client"

import type { ComponentProps, ReactNode } from "react"
import { Toolbar as Base } from "@base-ui/react/toolbar"

import { Tooltip, TooltipProvider } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

type Named<T> = Omit<T, "className" | "aria-label"> & { /** Read by screen readers. */ label: string; className?: string }

/** Tools for one thing on the page. Tab stops here once, then the arrow keys move between the tools. */
export function Toolbar({ label, className, ...props }: Named<ComponentProps<typeof Base.Root>>) {
  return (
    <TooltipProvider>
      <Base.Root
        aria-label={label}
        className={cn("flex w-fit max-w-full flex-wrap items-center gap-y-1 overflow-clip rounded-xl border border-border bg-background py-1 text-foreground", className)}
        {...props}
      />
    </TooltipProvider>
  )
}

/** Tools that belong together. A group stays whole when the toolbar breaks into rows. */
export function ToolbarGroup({ label, className, ...props }: Named<ComponentProps<typeof Base.Group>>) {
  // The line before the first group of each row lies outside the toolbar and is cut off.
  return <Base.Group aria-label={label} className={cn("-ms-px flex max-w-full flex-wrap items-center gap-0.5 border-s border-border px-1.5", className)} {...props} />
}

export type ToolbarButtonProps = Named<ComponentProps<typeof Base.Button>> & {
  /** With an icon, the label is the tooltip. Without one, it is the text. */
  icon?: ReactNode
  /** For a tool that is on or off. It stays down while it is on. */
  pressed?: boolean
}

/** Turned off with `disabled` it can still be reached, so the arrow keys never skip a place. */
export function ToolbarButton({ label, icon, pressed, className, ...props }: ToolbarButtonProps) {
  const button = (
    <Base.Button
      aria-label={icon ? label : undefined}
      // The tooltip repeats the name, so it is not read a second time.
      aria-describedby={undefined}
      aria-pressed={pressed}
      className={cn(
        "flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-medium outline-none select-none hover:bg-muted active:translate-y-px pointer-coarse:h-11 pointer-coarse:min-w-11",
        "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-disabled:cursor-default data-disabled:text-muted-foreground data-disabled:opacity-60 data-disabled:hover:bg-transparent data-disabled:active:translate-y-0",
        "aria-pressed:bg-primary aria-pressed:text-primary-foreground forced-colors:aria-pressed:bg-[Highlight] forced-colors:aria-pressed:text-[HighlightText] forced-colors:aria-pressed:forced-color-adjust-none aria-pressed:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_72%,black),0_1px_0_color-mix(in_oklab,var(--primary)_72%,black)]",
        "[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]",
        className
      )}
      {...props}
    >
      {icon ? <span aria-hidden className="flex">{icon}</span> : label}
    </Base.Button>
  )
  return icon ? <Tooltip content={label}>{button}</Tooltip> : button
}
