"use client"

import { useId, type ComponentProps, type ReactElement, type ReactNode } from "react"
import { PreviewCard as Base } from "@base-ui/react/preview-card"

import { cn } from "@/lib/utils"

export type HoverCardProps = Pick<ComponentProps<typeof Base.Positioner>, "side" | "align"> & {
  /** What to show. Text and pictures only: the pointer can enter the card, but the keyboard cannot. It mounts when the card opens. */
  content: ReactNode
  /** A link to the full page. On a phone it is the only way to this information. */
  children: ReactElement
  /** Wait before it opens, in milliseconds, so that a pointer passing by opens nothing. */
  delay?: number
  className?: string
}

/** A preview of the person or thing behind a link. Opens on hover and on keyboard focus. */
export function HoverCard({ content, children, side = "bottom", align = "start", delay = 450, className }: HoverCardProps) {
  const id = useId()
  return (
    <Base.Root>
      <Base.Trigger render={children} delay={delay} closeDelay={150} aria-describedby={id} />
      <Base.Portal>
        <Base.Positioner side={side} align={align} sideOffset={8} collisionPadding={8} className="z-50">
          <Base.Popup
            id={id}
            className={cn(
              "w-72 max-w-(--available-width) origin-(--transform-origin) rounded-xl border border-border bg-popover p-4 text-sm leading-5 text-popover-foreground shadow-lg outline-none [overflow-wrap:anywhere]",
              "transition-[scale,opacity] duration-120 ease-out data-ending-style:opacity-0 data-instant:transition-none data-starting-style:scale-97 data-starting-style:opacity-0 motion-reduce:transition-none",
              className
            )}
          >
            {content}
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}
