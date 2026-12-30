"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const english = {
  offline: "You are offline",
  /** Changes that wait on this device. */
  waiting: (count: number) => `${count} ${count === 1 ? "change waits" : "changes wait"} on this device`,
  sending: "Back online",
  sent: (sent: number, total: number) => `${sent} of ${total} sent`,
  /** Everything has left. The count is 0 when nothing had to wait. */
  done: (count: number) => (count === 0 ? "Back online" : count === 1 ? "Back online. Your change is sent." : `Back online. All ${count} changes are sent.`),
  failed: (count: number) => `${count} ${count === 1 ? "change was" : "changes were"} not sent`,
  retry: "Send again",
}

export type OfflineBarProps = {
  /** From `useOnline()`, or from your own connection check. */
  online: boolean
  /** How many changes are stored on this device and not sent yet. */
  waiting?: number
  /** What still works, and what has to wait. Shown while offline. */
  children?: ReactNode
  /** The connection is back but sending stopped. Say why, such as "The server did not answer." */
  failed?: ReactNode
  /** Sends the waiting changes again. */
  onRetry?: () => Promise<unknown> | void
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

const most = 12 // More keys than this are not counted by eye. The number says it.

/** Takes no space while online. Each waiting change is a key that is up. A sent change goes down. */
export function OfflineBar({ online, waiting = 0, children, failed, onRetry, messages, className }: OfflineBarProps) {
  const t = { ...english, ...messages }
  // An episode begins when the connection is lost and ends a moment after everything is sent.
  const [open, setOpen] = useState(!online || !!failed)
  const [total, setTotal] = useState(waiting)
  const [last, setLast] = useState(waiting)
  const [busy, setBusy] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  if ((!online || failed) && !open) {
    setOpen(true)
    setTotal(waiting)
    setLast(waiting)
  } else if (waiting !== last) {
    setLast(waiting)
    // More changes make the row longer. While offline nothing is sent, so fewer means they were taken back.
    setTotal(online ? total + Math.max(0, waiting - last) : Math.max(0, total + waiting - last))
  }

  const status = !online ? "offline" : failed ? "failed" : waiting > 0 ? "sending" : "done"
  useEffect(() => {
    if (!open || status !== "done") return
    const timer = setTimeout(() => { setOpen(false); setTotal(0) }, 4000)
    return () => clearTimeout(timer)
  }, [open, status])

  async function retry() {
    if (busy) return
    setBusy(true)
    try {
      await onRetry?.()
    } finally {
      // The button may go now. Focus stays at the bar instead of jumping to the top of the page.
      if (root.current?.contains(document.activeElement)) root.current.focus()
      setBusy(false)
    }
  }

  const sent = total - waiting
  const title =
    status === "offline" ? t.offline :
    status === "failed" ? t.failed(waiting) :
    status === "sending" ? t.sending : t.done(total)
  const count = status === "offline" ? waiting > 0 && t.waiting(waiting) : status === "sending" && t.sent(sent, total)
  const scale = Math.min(1, most / Math.max(total, 1))
  const down = Math.floor(sent * scale)

  return (
    // The region is always there, so screen readers hear the change. The running count is not read.
    <div ref={root} tabIndex={-1} className="outline-none">
      <p role="status" className="sr-only">{open && <>{title}{status === "offline" && waiting > 0 && `. ${t.waiting(waiting)}`}</>}</p>
      {open && (
        <div data-status={status} className={cn("flex w-full min-w-0 flex-wrap items-center gap-x-5 gap-y-3 rounded-xl bg-foreground px-4 py-3 text-[0.9375rem] leading-6 text-background", className)}>
          <div className="min-w-0 flex-[1_1_16rem]">
            <p className="font-semibold">{title}</p>
            {status === "offline" && children && <div className="text-pretty text-background/80">{children}</div>}
            {status === "failed" && <div className="text-pretty text-background/80">{failed}</div>}
          </div>
          {total > 0 && (
            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
              <span aria-hidden className="flex min-w-0 flex-wrap gap-x-1 gap-y-2 pt-[3px] pb-1">
                {Array.from({ length: Math.min(total, most) }, (_, index) => (
                  <span
                    key={index}
                    className={cn(
                      "h-5 w-3.5 rounded-[4px] outline outline-background/35 transition-[translate,box-shadow,background-color] duration-200 motion-reduce:transition-none",
                      index < down
                        ? "translate-y-0 bg-primary shadow-[0_1px_0_color-mix(in_oklab,var(--primary)_72%,black)]"
                        : "-translate-y-[3px] bg-background shadow-[0_4px_0_color-mix(in_oklab,var(--background)_55%,var(--foreground))]"
                    )}
                  />
                ))}
              </span>
              {count && <span className="text-sm tabular-nums">{count}</span>}
            </div>
          )}
          {status === "failed" && onRetry && <Button size="sm" className="outline-offset-2 outline-background/35 not-focus-visible:outline focus-visible:outline-background" pending={busy} onClick={retry}>{t.retry}</Button>}
        </div>
      )}
    </div>
  )
}
