"use client"

import { useState, type CSSProperties } from "react"
import { Pause, Play } from "lucide-react"

import { Button } from "@/components/ui/button"
import { axisTicks } from "@/components/ui/chart-scale"
import { cn } from "@/lib/utils"

const english = { pause: "Pause", play: "Go on", empty: "Waiting for the first value", lowest: "Lowest", highest: "Highest", missing: "No data" }

export type LiveChartProps = {
  /** What is measured, such as "Wind at the pier". */
  label: string
  /** Oldest first, at equal steps. `at` must be different for each. Keep at least `size` + 1 of them. `null` is a missing value. */
  points: readonly { at: string | number; value: number | null }[]
  /** Milliseconds between two values. The line glides for this long. */
  every: number
  /** How many values are visible. */
  size?: number
  /** The ends of the scale. Without them it follows the visible values, and can jump. */
  range?: readonly [number, number]
  format?: Intl.NumberFormatOptions
  locale?: string
  messages?: Partial<typeof english>
  className?: string
}

/** Values as they arrive. The line glides, and can be stopped to read it. */
export function LiveChart({ label, points, every, size = 30, range, format, locale = "en", messages, className }: LiveChartProps) {
  const t = { ...english, ...messages }
  // While it is stopped, the values from that moment stay. New ones go on arriving outside.
  const [stopped, setStopped] = useState<LiveChartProps["points"] | null>(null)
  const numbers = new Intl.NumberFormat(locale, format)
  // One more than is visible, so that nothing is missing on the left during the glide.
  const shown = (stopped ?? points).slice(-size - 1)
  const known = shown.flatMap((point) => (point.value === null ? [] : [point.value]))
  const newest = shown.at(-1)
  const ticks = axisTicks(range ?? known, false)
  const low = ticks[0]!, high = ticks.at(-1)!
  const step = 100 / (size - 1)
  const x = (index: number) => 100 - (shown.length - 1 - index) * step
  const y = (value: number) => ((high - value) / (high - low)) * 100
  const path = shown.map(({ value }, i) => (value === null ? "" : `${shown[i - 1]?.value == null ? "M" : "L"}${x(i)} ${y(value)}${shown[i - 1]?.value == null ? "h0.01" : ""}`)).join("")

  return (
    <figure className={cn("w-full min-w-0 text-foreground", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <figcaption className="text-sm leading-5 text-muted-foreground">{label}</figcaption>
          <p className={cn("mt-1 text-2xl leading-8 font-semibold tracking-[-0.03em] tabular-nums", newest?.value == null && "text-muted-foreground")}>{newest ? (newest.value === null ? t.missing : numbers.format(newest.value)) : "–"}</p>
        </div>
        {known.length > 0 && (
          <Button variant="ghost" size="icon" aria-label={stopped ? t.play : t.pause} title={stopped ? t.play : t.pause} onClick={() => setStopped(stopped ? null : points)}>
            {stopped ? <Play aria-hidden /> : <Pause aria-hidden />}
          </Button>
        )}
      </div>
      {known.length > 0 && <p className="sr-only">{t.lowest} {numbers.format(Math.min(...known))}. {t.highest} {numbers.format(Math.max(...known))}.</p>}
      <div aria-hidden dir="ltr" className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 pt-1 text-[0.8125rem] leading-5 text-muted-foreground tabular-nums">
        <div className="grid h-40">
          {known.length > 0 && ticks.map((tick) => <span key={tick} style={{ top: `${y(tick)}%` }} className="relative col-start-1 row-start-1 h-0 self-start text-end"><span className="relative -top-2.5">{numbers.format(tick)}</span></span>)}
        </div>
        <div className="relative h-40">
          {known.length > 0 && ticks.map((tick) => <span key={tick} style={{ top: `${y(tick)}%` }} className="absolute inset-x-0 h-px bg-border" />)}
          {!known.length ? <p className="absolute inset-0 grid place-items-center text-center text-sm">{t.empty}</p> : (
            <div className="absolute inset-x-0 -inset-y-2 overflow-hidden py-2 pr-7">
              {/* A new value makes a new layer. It starts one step to the right and glides into place. */}
              <div
                key={newest!.at}
                style={{ "--step": `${step}%`, transitionDuration: `${every}ms` } as CSSProperties}
                className={cn("relative size-full transition-[translate] ease-linear motion-reduce:transition-none starting:translate-x-(--step)", stopped && "transition-none")}
              >
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" strokeLinecap="round" strokeLinejoin="round" className="absolute inset-0 size-full overflow-visible">
                  <path d={path} vectorEffect="non-scaling-stroke" strokeWidth={4.5} style={{ stroke: "color-mix(in oklab, var(--primary) 60%, var(--foreground))" }} />
                  <path d={path} vectorEffect="non-scaling-stroke" strokeWidth={2.5} className="stroke-primary" />
                </svg>
                {newest!.value !== null && <span style={{ top: `${y(newest!.value)}%` }} className="absolute left-full size-3 -translate-1/2 rounded-full bg-primary shadow-[inset_0_0_0_1.5px_color-mix(in_oklab,var(--primary)_60%,var(--foreground)),0_0_0_2px_var(--background)]" />}
              </div>
            </div>
          )}
        </div>
      </div>
    </figure>
  )
}
