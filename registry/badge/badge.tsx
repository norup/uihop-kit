import type { ComponentProps, ReactNode } from "react"

import { cn } from "@/lib/utils"

const tones = {
  neutral: "border-border text-muted-foreground",
  positive: "border-transparent bg-accent text-accent-foreground",
  warning: "border-foreground/25 text-foreground",
  negative: "border-transparent bg-destructive/10 text-foreground",
}

/* Four different outlines, so the state survives without colour. */
const shapes = {
  neutral: <circle cx="6" cy="6" r="3.25" fill="none" stroke="currentColor" strokeWidth="1.5" />,
  positive: (
    <>
      <circle cx="6" cy="6" r="6" fill="currentColor" />
      <path
        d="m3.5 6.2 1.7 1.7 3.3-3.6"
        fill="none"
        className="stroke-background"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  warning: (
    <>
      <path d="M6 1.2 11.2 10.6H.8Z" fill="currentColor" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M6 4.6v2.6M6 9.1v.1" className="stroke-background" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  negative: (
    <>
      <path d="M3.5 0h5L12 3.5v5L8.5 12h-5L0 8.5v-5Z" className="fill-destructive" />
      <path d="m4 4 4 4m0-4L4 8" className="stroke-background" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
}

export type BadgeProps = ComponentProps<"span"> & {
  tone?: keyof typeof tones
  /** Replaces the shape of the tone. Pass `null` for no shape. */
  icon?: ReactNode
}

/** A short status in words, with a shape that matches its tone. */
export function Badge({ tone = "neutral", icon, className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex h-6 w-fit shrink-0 items-center gap-1.5 rounded-md border px-2 text-xs font-medium whitespace-nowrap [&_svg]:size-3 [&_svg]:shrink-0",
        tones[tone],
        className
      )}
      {...props}
    >
      {icon === undefined ? (
        <svg aria-hidden viewBox="0 0 12 12">
          {shapes[tone]}
        </svg>
      ) : (
        icon
      )}
      {children}
    </span>
  )
}
