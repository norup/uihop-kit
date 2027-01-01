"use client"

import type { ReactNode } from "react"
import { ChevronDown } from "lucide-react"

import { Button, type ButtonProps } from "@/components/ui/button"
import { Menu, MenuContent, MenuTrigger } from "@/components/ui/menu"
import { cn } from "@/lib/utils"

export type SplitButtonProps = Omit<ButtonProps, "size" | "variant"> & {
  variant?: "primary" | "secondary"
  /** The other ways to do it: MenuItem elements. */
  menu: ReactNode
  /** The name of the small button, such as "Other ways to send". */
  menuLabel: string
}

/** One usual action, and a menu with other ways to do the same thing. */
export function SplitButton({ variant = "primary", menu, menuLabel, pending, disabled, className, ...props }: SplitButtonProps) {
  return (
    <div role="group" className={cn("inline-flex max-w-full", variant === "primary" && "gap-px", className)}>
      <Button {...props} variant={variant} pending={pending} disabled={disabled} className="min-w-0 shrink rounded-e-none focus-visible:z-10" />
      <Menu>
        {/* The other ways wait too, so that one thing is not sent twice. */}
        <MenuTrigger disabled={disabled || pending} render={<Button variant={variant} size="icon" aria-label={menuLabel} className={cn("w-9 rounded-s-none focus-visible:z-10", variant === "secondary" && "-ms-px")} />}>
          <ChevronDown aria-hidden />
        </MenuTrigger>
        <MenuContent>{menu}</MenuContent>
      </Menu>
    </div>
  )
}
