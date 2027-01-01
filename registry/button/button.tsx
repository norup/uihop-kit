import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

const variants = {
  // The lower edge is a darker mix of the brand colour. Pressing moves the face down onto it.
  primary:
    "bg-primary text-primary-foreground forced-colors:border shadow-[inset_0_1px_rgb(255_255_255/0.3),0_var(--edge)_0_color-mix(in_oklab,var(--primary)_72%,black)] hover:brightness-[1.04] not-aria-disabled:active:translate-y-[calc(var(--edge)-1px)] not-aria-disabled:active:shadow-[inset_0_1px_rgb(255_255_255/0.3),0_1px_0_color-mix(in_oklab,var(--primary)_72%,black)]",
  secondary: "border border-border bg-background text-foreground hover:bg-muted aria-expanded:bg-muted",
  ghost: "text-foreground hover:bg-muted aria-expanded:bg-muted",
  // The page colour stays readable on both the dark red of light themes and the light red of dark themes.
  destructive: "bg-destructive text-background forced-colors:border hover:bg-destructive/90",
}
const sizes = {
  sm: "h-8 rounded-md [--edge:2px] px-3 text-sm",
  md: "h-10 rounded-lg [--edge:3px] px-4 text-sm",
  "icon-sm": "size-8 rounded-md [--edge:2px]",
  icon: "size-10 rounded-lg [--edge:3px]",
}

type Look = { variant?: keyof typeof variants; size?: keyof typeof sizes; className?: string }

/** The same look for a link: `<a className={buttonStyles({ variant: "secondary" })}>`. */
export function buttonStyles({ variant = "primary", size = "md", className }: Look = {}) {
  return cn(
    "relative inline-flex shrink-0 items-center justify-center gap-2 font-medium whitespace-nowrap transition duration-100 select-none motion-reduce:transition-none",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:cursor-default",
    "[&_svg]:shrink-0 [&_svg]:stroke-[1.75] [&_svg:not([class*='size-'])]:size-4",
    variants[variant],
    sizes[size],
    className
  )
}

export type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variants
  /** `icon` and `icon-sm` are square. Give them an `aria-label`. */
  size?: keyof typeof sizes
  /** Shows a spinner and ignores clicks. The button keeps its width and its focus. */
  pending?: boolean
}

export function Button({ variant, size, pending = false, type = "button", className, children, onClick, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      aria-busy={pending || props["aria-busy"]}
      aria-disabled={pending || props["aria-disabled"]}
      onClick={pending ? (event) => event.preventDefault() : onClick}
      className={buttonStyles({ variant, size, className })}
    >
      <span className={cn("inline-flex items-center gap-2", pending && "opacity-0")}>{children}</span>
      {pending && (
        <span aria-hidden className="absolute inset-0 grid place-items-center">
          <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-pulse" />
        </span>
      )}
    </button>
  )
}
