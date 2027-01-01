"use client"

import { useId, type ReactNode } from "react"
import { Progress as Base } from "@base-ui/react/progress"
import { CircleAlert } from "lucide-react"

import { cn } from "@/lib/utils"

export type ProgressProps = {
  /** What is happening now, such as "Uploading photos". Screen readers hear it again when it changes. */
  label: string
  /** How much is done. `null` when nobody can tell how long it takes. */
  value: number | null
  max?: number
  /** Something that changes often, such as "3 of 8 photos". It is not read out each time. */
  detail?: ReactNode
  /** Why it stopped, and what is safe. The bar stays where it was. */
  error?: ReactNode
  /** For the percentage. */
  locale?: string
  className?: string
}

const motion = "@keyframes progress-walk { to { translate: var(--walk) } }"

/** How far one task is, in words and as a bar. */
export function Progress({ label, value, max = 100, detail, error, locale = "en", className }: ProgressProps) {
  const id = useId()
  const known = value !== null
  // 99.6% is not finished yet, so it must not say 100%.
  const share = known && max > 0 ? Math.min(Math.max(value / max, 0), 1) : 0
  const percent = new Intl.NumberFormat(locale, { style: "percent" }).format(Math.floor(share * 100 + 1e-9) / 100)
  return (
    <Base.Root aria-labelledby={id} value={known ? share * 100 : null} getAriaValueText={() => (known ? percent : label)} className={cn("w-full min-w-0 text-foreground", className)}>
      <div className="flex items-baseline justify-between gap-4">
        <Base.Label id={id} className="min-w-0 text-[15px] leading-6 font-medium [overflow-wrap:anywhere]">{label}</Base.Label>
        {known && <span aria-hidden className="text-[15px] leading-6 font-medium tabular-nums">{percent}</span>}
      </div>
      <Base.Track className="relative mt-2 h-3 rounded-[4px] border border-input bg-muted">
        {known ? (
          share > 0 && (
            <span
              // Two pixels for the border of the track, so that 100% reaches its end.
              style={{ width: `calc(${share * 100}% + 2px)` }}
              className={cn(
                "absolute -inset-y-px -start-px min-w-1 rounded-[4px] transition-[width] duration-200 motion-reduce:transition-none",
                error ? "bg-muted-foreground" : "bg-primary shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_60%,var(--foreground))]"
              )}
            />
          )
        ) : (
          !error && (
            <>
              <style href="uihop-progress" precedence="default">{motion}</style>
              {/* A key that walks from end to end. It never looks like an amount. */}
              <span className="absolute start-0 -top-1 h-4 w-[28%] [--walk:257.14%] rtl:[--walk:-257.14%] animate-[progress-walk_1.1s_ease-in-out_infinite_alternate] rounded-[4px] bg-primary shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_60%,var(--foreground)),0_3px_0_color-mix(in_oklab,var(--primary)_60%,var(--foreground))] motion-reduce:start-[36%] motion-reduce:animate-none" />
            </>
          )
        )}
      </Base.Track>
      {detail && !error && <p className="mt-2 text-sm leading-5 text-muted-foreground tabular-nums">{detail}</p>}
      <p role="status" className="sr-only">{error ? "" : label}</p>
      <div role="alert">
        {error && (
          <p className="mt-2 flex gap-1.5 text-sm leading-5 text-destructive">
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 stroke-[1.75]" />
            <span className="min-w-0">{error}</span>
          </p>
        )}
      </div>
    </Base.Root>
  )
}
