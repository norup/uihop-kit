"use client"

import { useEffect, useState } from "react"

import { cn } from "@/lib/utils"

export type SpinnerProps = {
  /** Read by screen readers when the wait is long enough to notice. Say what is happening: "Checking the tide". */
  label?: string
  /** Nothing is shown before this many milliseconds. The space is taken at once. */
  delay?: number
  /** Size and colour, such as "size-6 text-muted-foreground". */
  className?: string
}

/** For a short wait of unknown length. A fast answer shows no spinner at all. */
export function Spinner({ label = "Loading", delay = 400, className }: SpinnerProps) {
  const [late, setLate] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setLate(true), delay)
    return () => clearTimeout(timer)
  }, [delay])
  return (
    <span role="status" className={cn("relative inline-block size-4 shrink-0 align-middle", className)}>
      {late && <><span className="sr-only">{label}</span><span aria-hidden className="absolute inset-0 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-pulse" /></>}
    </span>
  )
}
