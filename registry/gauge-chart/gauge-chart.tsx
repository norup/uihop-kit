import { useId } from "react"

import { cn } from "@/lib/utils"

const english = { low: "Too low", good: "As it should be", high: "Too high", missing: "No data" }

export type GaugeChartProps = {
  /** What is measured, such as "North hall". */
  label: string
  /** `null` when nobody knows. Zero is a number. */
  value: number | null
  min: number
  max: number
  /** From where to where it is as it should be. */
  good?: readonly [number, number]
  format?: Intl.NumberFormatOptions
  locale?: string
  messages?: Partial<typeof english>
  className?: string
}

/** One value on a dial. The needle turns to each new value, and words say if it is good. */
export function GaugeChart({ label, value, min, max, good, format, locale = "en", messages, className }: GaugeChartProps) {
  const t = { ...english, ...messages }
  const id = useId()
  const share = (n: number) => (max > min ? Math.min(Math.max((n - min) / (max - min), 0), 1) : 0)
  const numbers = new Intl.NumberFormat(locale, format)
  const state = value === null ? "missing" : !good ? "" : value < good[0] ? "low" : value > good[1] ? "high" : "good"
  const arc = "M10 60A50 50 0 0 1 110 60"

  return (
    <div
      role={value === null ? "group" : "meter"} aria-labelledby={id}
      {...(value !== null && { "aria-valuemin": min, "aria-valuemax": max, "aria-valuenow": Math.min(Math.max(value, min), max), "aria-valuetext": `${numbers.format(value)}${state && `, ${t[state]}`}` })}
      className={cn("w-full max-w-64 min-w-0 text-center text-foreground", className)}
    >
      <p id={id} className="text-sm leading-5 text-muted-foreground [overflow-wrap:anywhere]">{label}</p>
      <svg aria-hidden viewBox="0 0 120 70" fill="none" className="mt-3 w-full overflow-visible">
        <path d={arc} strokeWidth={10} className="stroke-foreground/12 forced-colors:stroke-[GrayText]" />
        {good && (
          <>
            <path d={arc} pathLength={1} strokeWidth={10} strokeDasharray={`0 ${share(good[0])} ${share(good[1]) - share(good[0])} 2`} style={{ stroke: "color-mix(in oklab, var(--primary) 60%, var(--foreground))" }} />
            <path d={arc} pathLength={1} strokeWidth={8.5} strokeDasharray={`0 ${share(good[0]) + 0.004} ${Math.max(share(good[1]) - share(good[0]) - 0.008, 0)} 2`} className="stroke-primary forced-colors:stroke-[Highlight]" />
          </>
        )}
        {value !== null && (
          <g style={{ rotate: `${share(value) * 180}deg`, transformOrigin: "60px 60px" }} className="transition-[rotate] duration-500 ease-out motion-reduce:transition-none">
            <path d="M60 60H13" strokeWidth={6} strokeLinecap="round" className="stroke-background forced-colors:stroke-[Canvas]" />
            <path d="M60 60H14" strokeWidth={3} strokeLinecap="round" className="stroke-foreground forced-colors:stroke-[CanvasText]" />
          </g>
        )}
        <circle cx={60} cy={60} r={5} className="fill-foreground forced-colors:fill-[CanvasText]" />
      </svg>
      <div aria-hidden className="flex justify-between text-[0.8125rem] leading-5 text-muted-foreground tabular-nums rtl:flex-row-reverse"><span>{numbers.format(min)}</span><span>{numbers.format(max)}</span></div>
      <p aria-hidden={value !== null} className={cn("text-2xl leading-8 font-semibold tracking-[-0.03em] tabular-nums", value === null && "text-muted-foreground")}>{value === null ? t.missing : numbers.format(value)}</p>
      {good && value !== null && <p aria-hidden className={cn("text-sm leading-5", state !== "good" && "font-medium text-destructive")}>{state && t[state]}</p>}
    </div>
  )
}
