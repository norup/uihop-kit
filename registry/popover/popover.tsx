"use client"

import { createContext, use, useMemo, useRef, type ComponentProps, type ReactNode, type RefObject } from "react"
import { Popover as Base } from "@base-ui/react/popover"

import { cn } from "@/lib/utils"

const Context = createContext<RefObject<HTMLDivElement | null> | null>(null)

export type PopoverProps = Omit<Base.Root.Props, "children"> & {
  children?: ReactNode
  /** Set it while a form inside has changes. A click outside then does not close it. Escape and Cancel still do. */
  unsaved?: boolean
}

/** Holds the open state. Use `open` and `onOpenChange` to control it yourself. */
export function Popover({ unsaved = false, onOpenChange, ...props }: PopoverProps) {
  const popup = useRef<HTMLDivElement>(null)
  return (
    <Context value={popup}>
      <Base.Root
        {...props}
        onOpenChange={(open, details) => {
          if (!open && unsaved && (details.reason === "outside-press" || details.reason === "focus-out")) {
            details.cancel()
            // A small push shows that it noticed the click and why nothing closed.
            if (details.reason === "outside-press" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
              popup.current?.animate([{ scale: 1 }, { scale: 1.025, offset: 0.4 }, { scale: 1 }], { duration: 180, easing: "ease-out" })
            return
          }
          onOpenChange?.(open, details)
        }}
      />
    </Context>
  )
}

/** Opens the popover. Pass your own button with `render`. */
export const PopoverTrigger = Base.Trigger

/** Closes the popover. Pass your own button with `render`. */
export const PopoverClose = Base.Close

export type PopoverContentProps = Omit<ComponentProps<typeof Base.Popup>, "title" | "className" | "ref"> &
  Pick<ComponentProps<typeof Base.Positioner>, "side" | "align" | "sideOffset"> & {
    /** Names the popover for everyone, including screen readers. */
    title: ReactNode
    /** When the button already says the same. Screen readers still read the title. */
    hideTitle?: boolean
    description?: ReactNode
    /** Name of the last button. It is seen only when the keyboard reaches it. */
    closeLabel?: string
    className?: string
  }

/** The panel. It turns to the other side near an edge and scrolls inside when the screen is too low. */
export function PopoverContent({ title, hideTitle, description, side = "bottom", align = "center", sideOffset = 10, closeLabel = "Close", className, children, ...props }: PopoverContentProps) {
  const popup = use(Context) ?? undefined
  return (
    <Base.Portal>
      <Base.Positioner side={side} align={align} sideOffset={sideOffset} collisionPadding={8} arrowPadding={14} className="z-50 outline-none">
        <Base.Popup
          ref={popup}
          className={cn(
            "relative flex max-h-(--available-height) w-80 max-w-(--available-width) origin-(--transform-origin) flex-col rounded-xl border border-border bg-popover text-sm text-popover-foreground shadow-lg outline-none",
            "transition-[scale,opacity] duration-120 ease-out data-ending-style:scale-97 data-ending-style:opacity-0 data-instant:transition-none data-starting-style:scale-97 data-starting-style:opacity-0 motion-reduce:transition-none",
            className
          )}
          {...props}
        >
          {/* Points at the control that this belongs to, also after the panel was moved away from an edge. */}
          <Base.Arrow className="size-3 rotate-45 border-border bg-popover data-[side=bottom]:-top-[6.5px] data-[side=bottom]:border-t data-[side=bottom]:border-l data-[side=left]:-right-[6.5px] data-[side=left]:border-t data-[side=left]:border-r data-[side=right]:-left-[6.5px] data-[side=right]:border-b data-[side=right]:border-l data-[side=top]:-bottom-[6.5px] data-[side=top]:border-r data-[side=top]:border-b data-[side=inline-end]:hidden data-[side=inline-start]:hidden" />
          <div className="relative min-h-0 overflow-y-auto overscroll-contain rounded-xl p-4 [overflow-wrap:anywhere]">
            <Base.Title className={hideTitle ? "sr-only" : "text-base leading-6 font-semibold tracking-[-0.015em]"}>{title}</Base.Title>
            {description && <Base.Description className={cn("leading-5 text-pretty text-muted-foreground", !hideTitle && "mt-0.5")}>{description}</Base.Description>}
            <div className={cn((!hideTitle || description) && "mt-3")}>{children}</div>
          </div>
          <Base.Close className="sr-only rounded-md outline-none focus-visible:not-sr-only focus-visible:mx-4 focus-visible:mb-3 focus-visible:self-end focus-visible:px-2 focus-visible:py-1 focus-visible:ring-2 focus-visible:ring-ring">{closeLabel}</Base.Close>
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  )
}

/** Actions of a form. Put the main action last. */
export function PopoverFooter({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mt-4 flex flex-wrap justify-end gap-2", className)} {...props} />
}
