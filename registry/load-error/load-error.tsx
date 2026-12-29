"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type LoadErrorProps = {
  /** What did not load, such as "Your team did not load". */
  title: string
  /** Why, and what the person can do. */
  description?: ReactNode
  /** Loads again. Return the promise, so the plug and the button can wait for it. */
  onRetry: () => Promise<unknown> | void
  retryLabel?: string
  className?: string
}

/** Stands where the content would be. Tries again on its own when the browser is back online. */
export function LoadError({ title, description, onRetry, retryLabel = "Try again", className }: LoadErrorProps) {
  const [trying, setTrying] = useState(false)
  const [failed, setFailed] = useState(0)
  const busy = useRef(false)

  async function retry() {
    if (busy.current) return
    busy.current = true
    setTrying(true)
    try {
      await onRetry()
    } finally {
      // After a success this component is usually gone, and these do nothing.
      busy.current = false
      setTrying(false)
      setFailed((n) => n + 1)
    }
  }
  const latest = useRef(retry)
  useEffect(() => { latest.current = retry })
  useEffect(() => {
    const online = () => void latest.current()
    window.addEventListener("online", online)
    return () => window.removeEventListener("online", online)
  }, [])

  const half = "relative flex flex-1 items-center transition-transform duration-300 ease-[cubic-bezier(.3,1.5,.5,1)] motion-reduce:transition-none"
  return (
    <div data-trying={trying || undefined} className={cn("group/load flex min-h-72 flex-col items-center justify-center overflow-hidden rounded-xl bg-muted/60 py-10 text-foreground", className)}>
      {/* The cables are longer than the panel, so their ends stay hidden while the halves move. */}
      <div aria-hidden className="flex w-full items-center gap-7">
        <div className={cn(half, "-ml-8 group-has-[button:hover]/load:translate-x-1.5 group-data-trying/load:translate-x-5")}>
          <span className="h-1.5 flex-1 bg-foreground" />
          <span className="h-5 w-2.5 rounded-l-sm bg-foreground" />
          <span className="h-11 w-12 rounded-lg bg-primary shadow-[inset_0_-4px_0_color-mix(in_oklab,var(--primary)_72%,black)]" />
          <span className="grid gap-2.5"><span className="h-1.5 w-3.5 rounded-r-full bg-foreground" /><span className="h-1.5 w-3.5 rounded-r-full bg-foreground" /></span>
        </div>
        <div className={cn(half, "z-10 -mr-8 group-has-[button:hover]/load:-translate-x-1.5 group-data-trying/load:-translate-x-5.5")}>
          <span className="grid h-14 w-12 content-center gap-2.5 rounded-lg bg-foreground pl-1.5"><span className="h-1.5 w-4 rounded-full bg-background/35" /><span className="h-1.5 w-4 rounded-full bg-background/35" /></span>
          <span className="h-5 w-2.5 rounded-r-sm bg-foreground" />
          <span className="h-1.5 flex-1 bg-foreground" />
        </div>
      </div>
      <div className="mt-8 flex flex-col items-center px-5 text-center">
        <div role="alert">
          <h2 className="text-xl leading-7 font-semibold tracking-[-0.025em] text-balance">{title}</h2>
          {description && <p className="mt-1 max-w-sm text-[15px] leading-6 text-balance text-muted-foreground">{description}</p>}
        </div>
        <Button className="mt-5" pending={trying} onClick={retry}>{retryLabel}</Button>
        <p role="status" className="mt-3 min-h-5 text-sm text-muted-foreground">{failed > 0 && !trying && (failed === 1 ? "Tried again. It still did not load." : `Tried ${failed} times. It still did not load.`)}</p>
      </div>
    </div>
  )
}
