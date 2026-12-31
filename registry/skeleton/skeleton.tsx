"use client"

import { useEffect, useState, type ComponentProps, type ReactNode } from "react"

import { cn } from "@/lib/utils"

const look = "block bg-foreground/10 motion-safe:animate-pulse"

/** One shape: a photo, a button, a small badge. Give it the size of the real thing. */
export function Skeleton({ className, ...props }: ComponentProps<"span">) {
  return <span aria-hidden {...props} className={cn(look, "h-10 rounded-lg", className)} />
}

/** Lines of text. Give it the text classes of the real text, and it takes exactly the same height. */
export function SkeletonText({ lines = 1, className }: { lines?: number; className?: string }) {
  return (
    <span aria-hidden className={cn("block w-full", className)}>
      {Array.from({ length: lines }, (_, index) => (
        <span key={index} className="flex h-[1lh] items-center">
          <span className={cn(look, "h-[0.7em] rounded-sm", lines > 1 && index === lines - 1 ? "w-3/5" : "w-full")} />
        </span>
      ))}
    </span>
  )
}

export type SkeletonGroupProps = {
  /** Read by screen readers once, instead of every shape. */
  label?: string
  /** Shown on top of the shapes when loading takes long, so nobody waits for a page that has stopped. */
  slow?: ReactNode
  /** When it counts as long, in milliseconds. */
  slowAfter?: number
  children: ReactNode
  className?: string
}

/** Holds the shapes of what is coming. They appear after a moment, so a fast answer does not blink. The space is taken at once. */
export function SkeletonGroup({ label = "Loading", slow = "Still loading. This takes longer than usual.", slowAfter = 8000, children, className }: SkeletonGroupProps) {
  const [late, setLate] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setLate(true), slowAfter)
    return () => clearTimeout(timer)
  }, [slowAfter])
  return (
    <div className={cn("relative w-full min-w-0", className)}>
      <div aria-hidden className="transition-opacity delay-200 duration-150 starting:opacity-0 motion-reduce:duration-0">{children}</div>
      <div role="status" className="pointer-events-none absolute inset-0 grid place-items-center">
        {late && slow ? <p className="max-w-[90%] rounded-lg border border-border bg-background px-3.5 py-2 text-center text-sm leading-5 text-balance text-foreground">{slow}</p> : <span className="sr-only">{label}</span>}
      </div>
    </div>
  )
}
