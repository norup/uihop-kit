"use client"

import { useId, type ReactNode } from "react"
import { Meter as Base } from "@base-ui/react/meter"

import { cn } from "@/lib/utils"

export type MeterProps = {
  /** What is limited, such as "Storage". */
  label: string
  used: number
  limit: number
  /** What will happen, such as "At 50 GB, new photos are not saved." Shown when a fifth or less is left. */
  near?: ReactNode
  /** What happens now, and the way out. Shown when nothing is left. */
  full?: ReactNode
  /** How to write the numbers, such as { style: "unit", unit: "gigabyte" }. */
  format?: Intl.NumberFormatOptions
  locale?: string
  /** Replaces "38 of 50", for example to translate it. */
  text?: string
  className?: string
}

/** How much of a limit is used. It says what happens at the end before the end is reached. */
export function Meter({ label, used, limit, near, full, format, locale = "en", text, className }: MeterProps) {
  const id = useId()
  const write = new Intl.NumberFormat(locale, format)
  const words = text ?? `${write.format(used)} of ${write.format(limit)}`
  const share = limit > 0 ? Math.min(Math.max(used / limit, 0), 1) : 1
  const note = share >= 1 ? full : share >= 0.8 ? near : null
  return (
    <Base.Root aria-labelledby={id} value={share * 100} getAriaValueText={() => words} className={cn("w-full min-w-0 text-foreground", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm leading-6">
        <Base.Label id={id} className="min-w-0 font-medium [overflow-wrap:anywhere]">{label}</Base.Label>
        <span aria-hidden className={cn("tabular-nums", share >= 1 ? "font-medium" : "text-muted-foreground")}>{words}</span>
      </div>
      <Base.Track className="relative mt-1 h-3 rounded-[4px] border border-input bg-muted">
        {share > 0 && (
          <span
            style={{ width: `${share * 100}%` }}
            className={cn("absolute -inset-y-px -start-px max-w-[calc(100%+2px)] min-w-1 rounded-[4px]", share >= 1 ? "w-[calc(100%+2px)]! bg-foreground forced-colors:bg-[CanvasText]" : "bg-primary forced-colors:bg-[Highlight] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_60%,var(--foreground))]")}
          />
        )}
      </Base.Track>
      {note && <div className={cn("mt-2 text-sm leading-5", share >= 1 && "font-medium")}>{note}</div>}
    </Base.Root>
  )
}
