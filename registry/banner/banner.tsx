"use client"

import { useId, type ReactNode } from "react"
import { CircleAlert, X } from "lucide-react"

import { cn } from "@/lib/utils"

export type BannerProps = {
  /** `problem`: something is broken now. `maintenance`: closed on purpose, with a barrier tape. */
  kind?: "note" | "problem" | "maintenance"
  /** What it is about, in a few words. For maintenance: what is down. */
  title: ReactNode
  /** What it means for the person, and what still works. */
  children?: ReactNode
  /** For maintenance: when it is over, in the person's own time, such as "Back at 14:30". */
  until?: ReactNode
  /** Where to look or what to do: one link or button. */
  action?: ReactNode
  /** Shows a close button. Remember the choice, so the banner does not come back. Leave it out while something is down. */
  onDismiss?: () => void
  dismissLabel?: string
  className?: string
}

/** One message about the whole page. Put it above the header, over the full width. */
export function Banner({ kind = "note", title, children, until, action, onDismiss, dismissLabel = "Close", className }: BannerProps) {
  const id = useId()
  return (
    <section aria-labelledby={id} data-kind={kind} className={cn("w-full min-w-0 border-b border-border bg-muted text-foreground", kind === "problem" && "border-b-2 border-destructive", className)}>
      {/* Hard stripes, as on the tape around a work site. */}
      {kind === "maintenance" && <div aria-hidden className="h-2.5 bg-[repeating-linear-gradient(-45deg,var(--primary)_0_12px,#17171a_12px_24px)]" />}
      <div className="flex items-start gap-3 px-4 py-3 text-[0.9375rem] leading-6 sm:px-6">
        {kind === "problem" && <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0 stroke-[1.75] text-destructive" />}
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-6 gap-y-2">
          <div className="min-w-0 flex-[1_1_16rem] [overflow-wrap:anywhere]">
            <p id={id} className="font-semibold">{title}</p>
            {children && <div className="text-pretty">{children}</div>}
          </div>
          {until && <p className="min-w-0 text-xl leading-7 font-semibold tracking-[-0.025em] tabular-nums">{until}</p>}
          {action && <div className="flex min-w-0 flex-wrap gap-2">{action}</div>}
        </div>
        {onDismiss && (
          <button type="button" aria-label={dismissLabel} onClick={onDismiss} className="-my-1 -me-2 grid size-8 shrink-0 place-items-center rounded-lg hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:-my-2.5 pointer-coarse:size-11">
            <X aria-hidden className="size-4 stroke-[1.75]" />
          </button>
        )}
      </div>
    </section>
  )
}
