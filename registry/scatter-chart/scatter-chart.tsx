"use client"

import { useRef, useState, type PointerEvent } from "react"

import { axisTicks } from "@/components/ui/chart-scale"
import { cn } from "@/lib/utils"

const english = { empty: "No data yet", name: "Name" }

type Axis = { label: string; format?: Intl.NumberFormatOptions; /** Starts the axis at zero. */ fromZero?: boolean }

export type ScatterChartProps = {
  /** The question, such as "Do longer boats take longer?" */
  label: string
  points: readonly { name: string; x: number; y: number }[]
  x: Axis
  y: Axis
  /** The name of the point to show first. Default: the highest. */
  main?: string
  locale?: string
  /** The points appear once. */
  animate?: boolean
  messages?: Partial<typeof english>
  className?: string
}

/** Two numbers for each thing. Shows if they go together, and who stands apart. */
export function ScatterChart({ label, points: given, x, y, main, locale = "en", animate, messages, className }: ScatterChartProps) {
  const t = { ...english, ...messages }
  const plot = useRef<HTMLDivElement>(null)
  const [chosen, setChosen] = useState<number | null>(null)
  // In the order of the lower axis, so the arrow keys go from left to right.
  const points = given.toSorted((a, b) => a.x - b.x)
  const empty = !points.length
  const named = points.findIndex((one) => one.name === main)
  const highest = points.reduce((best, one, i) => (one.y > points[best]!.y ? i : best), 0)
  const at = Math.min(chosen ?? (named < 0 ? highest : named), points.length - 1)
  const now = points[at]

  const writeX = new Intl.NumberFormat(locale, x.format).format, writeY = new Intl.NumberFormat(locale, y.format).format
  const xTicks = axisTicks(points.map((one) => one.x), x.fromZero ?? false), yTicks = axisTicks(points.map((one) => one.y), y.fromZero ?? false)
  const left = (value: number) => ((value - xTicks[0]!) / (xTicks.at(-1)! - xTicks[0]!)) * 100
  const top = (value: number) => ((yTicks.at(-1)! - value) / (yTicks.at(-1)! - yTicks[0]!)) * 100

  function point(event: PointerEvent) {
    const box = plot.current?.getBoundingClientRect()
    if (!box?.width) return
    const far = (one: { x: number; y: number }) => Math.hypot(box.left + (left(one.x) / 100) * box.width - event.clientX, box.top + (top(one.y) / 100) * box.height - event.clientY)
    setChosen(points.reduce((best, one, i) => (far(one) < far(points[best]!) ? i : best), 0))
  }

  return (
    <figure className={cn("w-full min-w-0 text-foreground", className)}>
      <figcaption className="text-sm leading-5 text-muted-foreground">{label}</figcaption>
      {now && (
        <div aria-hidden className="mt-1">
          <p className="text-xl leading-7 font-semibold tracking-[-0.02em] [overflow-wrap:anywhere]">{now.name}</p>
          <p className="flex flex-wrap gap-x-5 text-sm leading-5 tabular-nums"><span>{x.label}: {writeX(now.x)}</span><span>{y.label}: {writeY(now.y)}</span></p>
        </div>
      )}
      <p aria-hidden className="mt-4 text-[0.8125rem] leading-5 text-muted-foreground">{y.label}</p>
      <div dir="ltr" className={cn("mt-2 grid grid-cols-[auto_minmax(0,1fr)] pt-1 text-[0.8125rem] leading-5 text-muted-foreground tabular-nums", !empty && "gap-x-3")}>
        <div aria-hidden className="grid h-56">
          {!empty && yTicks.map((tick) => <span key={tick} style={{ top: `${top(tick)}%` }} className="relative col-start-1 row-start-1 h-0 self-start text-end"><span className="relative -top-2.5">{writeY(tick)}</span></span>)}
        </div>
        <div className="relative rounded-sm outline-offset-4 outline-ring has-focus-visible:outline-2">
          <div ref={plot} aria-hidden onPointerDown={empty ? undefined : point} onPointerMove={empty ? undefined : point} onPointerLeave={(event) => { if (event.pointerType === "mouse") setChosen(null) }} className="relative h-56 touch-pan-y select-none">
            {yTicks.map((tick) => <span key={tick} style={{ top: `${top(tick)}%` }} className="absolute inset-x-0 h-px bg-border" />)}
            {!empty && xTicks.map((tick) => <span key={tick} style={{ left: `${left(tick)}%` }} className="absolute inset-y-0 w-px bg-border" />)}
            {now && <><span style={{ top: `${top(now.y)}%`, width: `${left(now.x)}%` }} className="absolute left-0 h-px bg-foreground" /><span style={{ left: `${left(now.x)}%`, top: `${top(now.y)}%` }} className="absolute bottom-0 w-px bg-foreground" /></>}
            {points.map((one, i) => (
              <span
                key={i}
                style={{ left: `${left(one.x)}%`, top: `${top(one.y)}%` }}
                className={cn(
                  "absolute -translate-1/2 rounded-full",
                  i === at ? "z-10 size-4 bg-primary forced-colors:bg-[Highlight] shadow-[inset_0_0_0_1.5px_color-mix(in_oklab,var(--primary)_60%,var(--foreground)),0_0_0_2px_var(--background)]" : "size-2.5 bg-foreground/50 forced-colors:bg-[CanvasText]",
                  animate && "transition-[scale,opacity] duration-300 ease-out motion-reduce:transition-none starting:scale-0 starting:opacity-0"
                )}
              />
            ))}
            {empty && <p className="absolute inset-0 grid place-items-center text-sm">{t.empty}</p>}
          </div>
          {now && (
            <>
              <div aria-hidden className="relative mt-2 h-5">{xTicks.map((tick) => <span key={tick} style={{ left: `${left(tick)}%`, translate: `-${left(tick)}%` }} className="absolute">{writeX(tick)}</span>)}</div>
              <input
                type="range" className="sr-only" aria-label={label} min={0} max={points.length - 1} value={at}
                aria-valuetext={`${now.name}: ${x.label} ${writeX(now.x)}; ${y.label} ${writeY(now.y)}`}
                onChange={(event) => setChosen(event.target.valueAsNumber)}
              />
            </>
          )}
        </div>
      </div>
      <p aria-hidden className="mt-1 text-end text-[0.8125rem] leading-5 text-muted-foreground">{x.label}</p>
      {!empty && (
        <div className="sr-only">
          <table>
            <caption>{label}</caption>
            <thead><tr><th scope="col">{t.name}</th><th scope="col">{x.label}</th><th scope="col">{y.label}</th></tr></thead>
            <tbody>{points.map((one, i) => <tr key={i}><th scope="row">{one.name}</th><td>{writeX(one.x)}</td><td>{writeY(one.y)}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </figure>
  )
}
