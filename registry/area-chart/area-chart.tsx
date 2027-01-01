"use client"

import { useRef, useState, type PointerEvent } from "react"

import { axisTicks, placeDates, splitRuns } from "@/components/ui/chart-scale"
import { cn } from "@/lib/utils"

const english = { total: "Total", missing: "No data", empty: "No data yet", date: "Date" }

export type AreaChartProps = {
  /** What is added up, such as "Income by job". */
  label: string
  /** Oldest first: "2026-12-31", or "2026-12" for months. */
  dates: readonly string[]
  /** Two to four parts of one total, zero or more. The first lies on the flat line at the bottom, so it is the easiest to read. */
  parts: readonly { name: string; values: readonly (number | null)[] }[]
  format?: Intl.NumberFormatOptions
  dateFormat?: Intl.DateTimeFormatOptions
  locale?: string
  /** Uncovers the chart once, from left to right. */
  animate?: boolean
  messages?: Partial<typeof english>
  className?: string
}

const edge = "color-mix(in oklab, var(--primary) 60%, var(--foreground))"

/** How a total is made up over time. Point at a date, or use the arrow keys, to read it. */
export function AreaChart({ label, dates, parts, format, dateFormat = { day: "numeric", month: "short" }, locale = "en", animate, messages, className }: AreaChartProps) {
  const t = { ...english, ...messages }
  const plot = useRef<HTMLDivElement>(null)
  const [chosen, setChosen] = useState<number | null>(null)
  const numbers = new Intl.NumberFormat(locale, { ...(format?.style === "currency" && { trailingZeroDisplay: "stripIfInteger" }), ...format })
  const days = new Intl.DateTimeFormat(locale, { ...dateFormat, timeZone: "UTC" })
  // Node and Safari do not always shorten a month alike (Sept, Sep), so the places that show a date allow a difference.
  const writeDate = (index: number) => days.format(Date.parse(dates[index]!))
  const write = (value: number | null | undefined) => (value == null ? t.missing : numbers.format(value))

  // A total with an unknown part is not known either.
  const totals = dates.map((_, i) => (parts.length && parts.every((part) => part.values[i] != null) ? parts.reduce((sum, part) => sum + part.values[i]!, 0) : null))
  const empty = totals.every((total) => total === null)
  const places = placeDates(dates)
  const ticks = axisTicks(totals)
  const high = ticks.at(-1)!
  const y = (value: number) => 100 - (value / high) * 100
  const fill = (index: number) => (index ? `color-mix(in oklab, var(--foreground) ${82 - ((index - 1) * 54) / Math.max(parts.length - 2, 1)}%, var(--background))` : "var(--primary)")
  const at = Math.min(chosen ?? totals.findLastIndex((total) => total !== null), dates.length - 1)

  const areas = parts.map((_, index) => {
    const below = (i: number, count: number) => parts.slice(0, count).reduce((sum, part) => sum + part.values[i]!, 0)
    const spot = (i: number, count: number) => `${places[i]! * 100} ${y(below(i, count))}`
    return splitRuns(places, totals).map((run) => `M${run.map((i) => spot(i, index + 1)).join("L")}L${run.toReversed().map((i) => spot(i, index)).join("L")}Z`).join("")
  })

  function point(event: PointerEvent) {
    const box = plot.current?.getBoundingClientRect()
    if (!box?.width) return
    const x = (event.clientX - box.left) / box.width
    setChosen(places.reduce((best, one, i) => (Math.abs(one - x) < Math.abs(places[best]! - x) ? i : best), 0))
  }

  return (
    <figure className={cn("w-full min-w-0 text-foreground", className)}>
      <figcaption className="text-sm leading-5 text-muted-foreground">{label}{!empty && <span aria-hidden suppressHydrationWarning>, {writeDate(at)}</span>}</figcaption>
      {!empty && (
        <div aria-hidden>
          <p className="mt-1 text-2xl leading-8 font-semibold tracking-[-0.03em] tabular-nums">{write(totals[at])}</p>
          <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm leading-5">
            {parts.map((part, i) => (
              <li key={i} className="flex min-w-0 items-center gap-2">
                <span style={{ background: fill(i), boxShadow: i ? undefined : `inset 0 0 0 1px ${edge}` }} className="size-3 shrink-0 rounded-[3px] forced-color-adjust-none" />
                <span className="min-w-0 [overflow-wrap:anywhere]">{part.name}</span>
                <span className="text-muted-foreground tabular-nums">{write(part.values[at])}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {/* Time runs from left to right in every language here, as the numbers do. */}
      <div dir="ltr" className={cn("mt-4 grid grid-cols-[auto_minmax(0,1fr)] pt-1 text-[0.8125rem] leading-5 text-muted-foreground tabular-nums", !empty && "gap-x-3")}>
        <div aria-hidden className="grid h-48">
          {!empty && ticks.map((tick) => <span key={tick} style={{ top: `${y(tick)}%` }} className="relative col-start-1 row-start-1 h-0 self-start text-end"><span className="relative -top-2.5">{numbers.format(tick)}</span></span>)}
        </div>
        <div
          ref={plot}
          onPointerDown={empty ? undefined : point}
          onPointerMove={empty ? undefined : point}
          onPointerLeave={(event) => { if (event.pointerType === "mouse") setChosen(null) }}
          className="relative touch-pan-y rounded-sm outline-offset-4 outline-ring select-none has-focus-visible:outline-2"
        >
          <div aria-hidden className="relative h-48">
            {ticks.map((tick) => <span key={tick} style={{ top: `${y(tick)}%` }} className={cn("absolute inset-x-0 h-px", tick === 0 ? "bg-input" : "bg-border")} />)}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className={cn("absolute inset-0 size-full overflow-visible [clip-path:inset(-4px)]", animate && "transition-[clip-path] duration-700 ease-out motion-reduce:transition-none starting:[clip-path:inset(-4px_100%_-4px_-4px)]")}
            >
              {/* The thin line of the same colour keeps a single day between two gaps visible. */}
              {areas.map((path, i) => <path key={i} d={path} fill={fill(i)} stroke={i ? fill(i) : edge} strokeWidth={1} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />).reverse()}
            </svg>
            {empty ? <p className="absolute inset-0 grid place-items-center text-sm">{t.empty}</p> : <span style={{ left: `${places[at]! * 100}%` }} className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-foreground shadow-[0_0_0_1.5px_var(--background)]" />}
          </div>
          {!empty && (
            <>
              <div aria-hidden className="mt-2 flex justify-between"><span suppressHydrationWarning>{writeDate(0)}</span>{dates.length > 1 && <span suppressHydrationWarning>{writeDate(dates.length - 1)}</span>}</div>
              <input
                suppressHydrationWarning type="range" className="sr-only" aria-label={label} min={0} max={dates.length - 1} value={at}
                aria-valuetext={`${writeDate(at)}: ${t.total} ${write(totals[at])}; ${parts.map((part) => `${part.name} ${write(part.values[at])}`).join("; ")}`}
                onChange={(event) => setChosen(event.target.valueAsNumber)}
              />
            </>
          )}
        </div>
      </div>
      {!empty && (
        <div className="sr-only">
          <table>
            <caption>{label}</caption>
            <thead><tr><th scope="col">{t.date}</th>{parts.map((part, i) => <th key={i} scope="col">{part.name}</th>)}<th scope="col">{t.total}</th></tr></thead>
            <tbody>{dates.map((date, i) => <tr key={date}><th scope="row" suppressHydrationWarning>{writeDate(i)}</th>{parts.map((part, n) => <td key={n}>{write(part.values[i])}</td>)}<td>{write(totals[i])}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </figure>
  )
}
