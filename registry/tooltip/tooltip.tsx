"use client"

import { useId, type ComponentProps, type ReactElement, type ReactNode } from "react"
import { Tooltip as Base } from "@base-ui/react/tooltip"

import { cn } from "@/lib/utils"

/** Optional. Put it around a toolbar so that the next tooltip opens without a wait. */
export const TooltipProvider = Base.Provider

export type TooltipProps = Omit<ComponentProps<typeof Base.Root>, "children"> &
  Pick<ComponentProps<typeof Base.Positioner>, "side" | "align"> & {
    /** Extra information in a few words. Never the only place where something important is said. */
    content: ReactNode
    /** One element that can take focus, such as a button or a link. */
    children: ReactElement
    /** Wait before it opens on hover, in milliseconds. Keyboard focus opens it at once. */
    delay?: number
    className?: string
  }

export function Tooltip({ content, children, side = "top", align = "center", delay = 400, className, ...props }: TooltipProps) {
  const id = useId()
  return (
    <Base.Root {...props}>
      <Base.Trigger render={children} delay={delay} aria-describedby={id} />
      <Base.Portal>
        <Base.Positioner side={side} align={align} sideOffset={8} collisionPadding={8} className="z-[70]">
          <Base.Popup
            id={id}
            role="tooltip"
            className={cn(
              "max-w-64 origin-(--transform-origin) rounded-lg bg-foreground px-2.5 py-1.5 text-[13px] leading-[18px] text-pretty text-background shadow-md",
              "transition-[scale,opacity] duration-100 ease-out data-ending-style:opacity-0 data-instant:transition-none data-starting-style:scale-97 data-starting-style:opacity-0 motion-reduce:transition-none",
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
