"use client"

import type { ComponentProps, ReactNode } from "react"
import { Menu as Base } from "@base-ui/react/menu"

import { cn } from "@/lib/utils"

const row =
  // The outline is for contrast themes of Windows, which remove background colours.
  "-outline-offset-2 forced-colors:data-highlighted:[outline:2px_solid_Highlight] flex min-h-9 cursor-default items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm leading-5 outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground pointer-coarse:min-h-11 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]"

/** Holds the open state. */
export const Menu = Base.Root

/** Opens the menu. Pass your own button with `render`. */
export const MenuTrigger = Base.Trigger

export type MenuContentProps = Omit<ComponentProps<typeof Base.Popup>, "className"> &
  Pick<ComponentProps<typeof Base.Positioner>, "side" | "align" | "sideOffset"> & { className?: string }

export function MenuContent({ side = "bottom", align = "end", sideOffset = 6, className, ...props }: MenuContentProps) {
  return (
    <Base.Portal>
      <Base.Positioner side={side} align={align} sideOffset={sideOffset} collisionPadding={8} className="z-50 outline-none">
        <Base.Popup
          className={cn(
            "max-h-(--available-height) max-w-[min(20rem,var(--available-width))] min-w-48 origin-(--transform-origin) overflow-y-auto rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg outline-none",
            "transition-[scale,opacity] duration-100 ease-out data-ending-style:opacity-0 data-instant:transition-none data-starting-style:scale-97 data-starting-style:opacity-0 motion-reduce:transition-none",
            className
          )}
          {...props}
        />
      </Base.Positioner>
    </Base.Portal>
  )
}

export type MenuItemProps = Omit<ComponentProps<typeof Base.Item>, "className"> & {
  /** A 16px icon. Decorative, so the text must make sense without it. */
  icon?: ReactNode
  /** For actions that remove something. */
  destructive?: boolean
  /** Turns the item off and shows why. Keyboard users can still reach and read it. */
  disabledReason?: string
  className?: string
}

export function MenuItem({ icon, destructive, disabledReason, disabled, className, children, ...props }: MenuItemProps) {
  return (
    <Base.Item
      disabled={disabled || Boolean(disabledReason)}
      className={cn(
        row,
        destructive && "text-destructive data-highlighted:bg-destructive/10 data-highlighted:text-destructive",
        "data-disabled:text-muted-foreground",
        disabledReason && "items-start",
        className
      )}
      {...props}
    >
      {icon && (
        <span aria-hidden className={cn("flex", !destructive && "text-muted-foreground", disabledReason && "mt-0.5")}>
          {icon}
        </span>
      )}
      {disabledReason ? (
        <span className="min-w-0">
          {children}
          <span className="block text-xs leading-4 text-pretty">{disabledReason}</span>
        </span>
      ) : (
        children
      )}
    </Base.Item>
  )
}

export type MenuLinkItemProps = Omit<ComponentProps<typeof Base.LinkItem>, "className"> & {
  icon?: ReactNode
  className?: string
}

/** An item that goes to another page. Pass your router link with `render`. */
export function MenuLinkItem({ icon, className, children, ...props }: MenuLinkItemProps) {
  return (
    <Base.LinkItem closeOnClick className={cn(row, className)} {...props}>
      {icon && (
        <span aria-hidden className="flex text-muted-foreground">
          {icon}
        </span>
      )}
      {children}
    </Base.LinkItem>
  )
}

/** Items that belong together, under a short label. */
export function MenuGroup({ label, children, ...props }: ComponentProps<typeof Base.Group> & { label: ReactNode }) {
  return (
    <Base.Group {...props}>
      <Base.GroupLabel className="px-2.5 pt-1.5 pb-1 text-xs text-muted-foreground">{label}</Base.GroupLabel>
      {children}
    </Base.Group>
  )
}

export function MenuSeparator({
  className,
  ...props
}: Omit<ComponentProps<typeof Base.Separator>, "className"> & { className?: string }) {
  return <Base.Separator className={cn("mx-2.5 my-1.5 h-px bg-border", className)} {...props} />
}
