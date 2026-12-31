"use client"

import type { ReactElement, ReactNode } from "react"
import { ContextMenu as Base } from "@base-ui/react/context-menu"

import { MenuContent } from "@/components/ui/menu"

export type ContextMenuProps = {
  /** `MenuItem`, `MenuGroup` and `MenuSeparator` from our menu. Use the same ones in a visible button. */
  items: ReactNode
  /** One element, such as a row or a card. While the menu is open it has `data-popup-open`. */
  children: ReactElement
}

/** Opens a menu where the person right clicks or holds a finger. A shortcut, never the only way. */
export function ContextMenu({ items, children }: ContextMenuProps) {
  return (
    <Base.Root>
      {/* Holding a finger must open the menu, not select the text. */}
      <Base.Trigger render={children} className="pointer-coarse:select-none" />
      <MenuContent align="start" sideOffset={0}>
        {items}
      </MenuContent>
    </Base.Root>
  )
}
