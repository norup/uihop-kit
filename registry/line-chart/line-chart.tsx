"use client"

import { useRef, useState, type CSSProperties, type PointerEvent } from "react"

import { cn } from "@/lib/utils"
import { axisTicks, missingSpans, placeDates, splitRuns, type Values } from "./chart-scale"

const english = { missing: "No data", unfinished: "Still counting", empty: "No data yet", date: "Date" }

export type ChartLine = {
  name: string
  /** One value for each date. `null` is a missing value and leaves a gap. Never send 0 for it. */
  values: Values
  /** The last value is not final, such as today at noon. It is drawn with dashes. */
  unfinished?: boolean
}

export type LineChartProps = {
  /** What is counted, such as "Boats lifted per day". */
  label: string
  /** Oldest first: "2026-12-31", or "2026-12" for months. */
  dates: readonly string[]
  /** The first is the one that matters. The other two are there to compare. */
  lines: readonly [ChartLine, ChartLine?, ChartLine?]
  /** Such as { style: "currency", currency: "EUR" }. */
  format?: Intl.NumberFormatOptions
  /** How to write a date. */
  dateFormat?: Intl.DateTimeFormatOptions
  locale?: string
  /** Turn it off for values where zero means nothing special, such as a temperature. */
  fromZero?: boolean
  /** Uncovers the lines once, from left to right. */
  animate?: boolean
  messages?: Partial<typeof english>
  className?: string
}

const edge = "color-mix(in oklab, var(--primary) 60%, var(--foreground))"
const strokes = ["var(--primary)", "var(--foreground)", "color-mix(in oklab, var(--muted-foreground) 80%, var(--background))"]

/** Change over time. Slide the date key, or use the arrow keys, to read any day. */
export function LineChart({ label, dates, lines: given, format, dateFormat = { day: "numeric", month: "short" }, locale = "en", fromZero = true, animate, messages, className }: LineChartProps) {
  const t = { ...english, ...messages }
  const plot = useRef<HTMLDivElement>(null)
  const [chosen, setChosen] = useState<number | null>(null)

  const lines = given.filter((line) => line !== undefined)
  const numbers = new Intl.NumberFormat(locale, { ...(format?.style === "currency" && { trailingZeroDisplay: "stripIfInteger" }), ...format })
  const days = new Intl.DateTimeFormat(locale, { ...dateFormat, timeZone: "UTC" })
  // Node and Safari do not always shorten a month alike (Sept, Sep), so the places that show a date allow a difference.
  const writeDate = (index: number) => days.format(Date.parse(dates[index]!))
  const places = placeDates(dates)
  const ticks = axisTicks(lines.flatMap((line) => line.values.slice(0, dates.length)), fromZero)
  const low = ticks[0]!, high = ticks.at(-1)!
  const y = (value: number) => ((high - value) / (high - low)) * 100
  const spans = missingSpans(places, lines.map((line) => line.values))

  const lastOf = (line: ChartLine) => dates.findLastIndex((_, i) => line.values[i] != null)
  const open = (line: ChartLine, index: number) => !!line.unfinished && index === lastOf(line)
  const empty = lines.every((line) => lastOf(line) < 0)
  // At rest it shows the newest final value. Half a day would look like a bad day.
  const main = lines[0]!
  const newest = Math.max(lastOf(main), 0)
  const final = main.unfinished ? dates.findLastIndex((_, i) => i < newest && main.values[i] != null) : newest
  const at = Math.min(chosen ?? (final < 0 ? newest : final), dates.length - 1)
  const place = (places[at] ?? 0) * 100

  const writeValue = (line: ChartLine, index: number) => {
    const value = line.values[index]
    return value == null ? t.missing : numbers.format(value) + (open(line, index) ? `, ${t.unfinished.toLocaleLowerCase(locale)}` : "")
  }

  function point(event: PointerEvent) {
    const box = plot.current?.getBoundingClientRect()
    if (!box?.width) return
    const x = (event.clientX - box.left) / box.width
    setChosen(places.reduce((best, one, i) => (Math.abs(one - x) < Math.abs(places[best]! - x) ? i : best), 0))
  }

  return (
    <figure className={cn("w-full min-w-0 text-foreground", className)}>
      <figcaption className="text-sm leading-5 text-muted-foreground">{label}</figcaption>
      <div aria-hidden className="mt-1 flex min-h-8 flex-wrap items-end gap-x-6 gap-y-2">
        {!empty && lines.map((line, i) => {
          const value = line.values[at]
          return (
            <div key={i} className="min-w-0">
              {lines.length > 1 && <p className="flex items-center gap-2 text-sm leading-5"><LineKey index={i} /><span className="min-w-0 [overflow-wrap:anywhere]">{line.name}</span></p>}
              <p className={cn("flex flex-wrap items-baseline gap-x-2 leading-8 font-semibold tracking-[-0.03em]", lines.length > 1 ? "text-xl" : "text-2xl", value == null && "text-muted-foreground")}>
                {value == null ? t.missing : numbers.format(value)}
                {value != null && open(line, at) && <span className="text-sm font-normal tracking-normal text-muted-foreground">{t.unfinished}</span>}
              </p>
            </div>
          )
        })}
      </div>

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
          className="group/plot relative touch-pan-y select-none"
        >
          <div aria-hidden className="relative h-48">
            {spans.map(([from, to]) => <span key={from} style={{ left: `${from * 100}%`, width: `${(to - from) * 100}%` }} className="absolute inset-y-0 bg-muted" />)}
            {ticks.map((tick) => <span key={tick} style={{ top: `${y(tick)}%` }} className={cn("absolute inset-x-0 h-px", tick === 0 ? "bg-input" : "bg-border")} />)}
            {!empty && <span style={{ left: `${place}%` }} className="absolute top-0 -bottom-2 w-px -translate-x-1/2 bg-foreground" />}
            {/* The first line is drawn last, so it lies on top. */}
            {lines.map((line, i) => <Line key={i} index={i} line={line} places={places} y={y} last={line.unfinished ? lastOf(line) : -1} animate={animate} />).reverse()}
            {lines.map((line, i) => {
              const last = lastOf(line)
              return [...new Set(line.unfinished && last >= 0 ? [last, at] : [at])].map((index) => {
                const value = line.values[index]
                return value != null && (
                  <span
                    key={`${i}-${index}`}
                    style={{ left: `${places[index]! * 100}%`, top: `${y(value)}%`, borderColor: strokes[i], "--rim": i ? "transparent" : edge, background: open(line, index) ? "var(--background)" : strokes[i] } as CSSProperties}
                    className="absolute size-2.5 -translate-1/2 rounded-full border-2 shadow-[0_0_0_1px_var(--rim),0_0_0_2.5px_var(--background)]"
                  />
                )
              })
            }).reverse()}
            {empty && <p className="absolute inset-0 grid place-items-center text-sm">{t.empty}</p>}
          </div>
          {!empty && (
            <>
              <div className="relative mt-2 h-8" aria-hidden>
                {dates.length > 1 && place > 30 && <span className="absolute top-1 left-0" suppressHydrationWarning>{writeDate(0)}</span>}
                {dates.length > 1 && place < 70 && <span className="absolute top-1 right-0" suppressHydrationWarning>{writeDate(dates.length - 1)}</span>}
                <span
                  suppressHydrationWarning
                  style={{ left: `${place}%`, translate: `-${place}%` }}
                  className="absolute top-0 rounded-md border border-input bg-background px-2 py-0.5 font-medium whitespace-nowrap text-foreground shadow-[0_3px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] group-active/plot:top-0.5 group-active/plot:shadow-[0_1px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] group-has-focus-visible/plot:outline-2 group-has-focus-visible/plot:outline-offset-2 group-has-focus-visible/plot:outline-ring"
                >
                  {writeDate(at)}
                </span>
              </div>
              <input
                suppressHydrationWarning
                type="range"
                className="sr-only"
                aria-label={label}
                min={0}
                max={dates.length - 1}
                value={at}
                aria-valuetext={`${writeDate(at)}: ${lines.map((line) => (lines.length > 1 ? `${line.name} ` : "") + writeValue(line, at)).join("; ")}`}
                onChange={(event) => setChosen(event.target.valueAsNumber)}
              />
            </>
          )}
        </div>
      </div>

      {!empty && (spans.length > 0 || lines.some((line) => line.unfinished)) && (
        <div aria-hidden className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[0.8125rem] leading-5 text-muted-foreground">
          {spans.length > 0 && <span className="flex items-center gap-2"><span className="h-3.5 w-5 rounded-[3px] border border-border bg-muted" />{t.missing}</span>}
          {lines.some((line) => line.unfinished) && <span className="flex items-center gap-2"><span className="w-5 border-t-2 border-dashed border-current" />{t.unfinished}</span>}
        </div>
      )}
      {!empty && (
        <div className="sr-only">
          <table>
            <caption>{label}</caption>
            <thead><tr><th scope="col">{t.date}</th>{lines.map((line, i) => <th key={i} scope="col">{line.name}</th>)}</tr></thead>
            <tbody>{dates.map((date, i) => <tr key={date}><th scope="row" suppressHydrationWarning>{writeDate(i)}</th>{lines.map((line, n) => <td key={n}>{writeValue(line, i)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
    </figure>
  )
}

/** The first line is a raised key: the brand colour on an edge that leans to the text colour, so any brand stays visible in light and dark. */
function Line({ index, line, places, y, last, animate }: { index: number; line: ChartLine; places: number[]; y: (value: number) => number; last: number; animate?: boolean }) {
  const spot = (i: number) => `${places[i]! * 100} ${y(line.values[i]!)}`
  let solid = "", dashed = ""
  for (const run of splitRuns(places, line.values)) {
    const done = run.at(-1) === last ? run.slice(0, -1) : run
    // A single point becomes a dot, because the ends of the line are round.
    if (done.length) solid += `M${done.map(spot).join("L")}${done.length === 1 ? "h0.01" : ""}`
    if (done.length && done !== run) dashed = `M${spot(done.at(-1)!)}L${spot(last)}`
  }
  const draw = (stroke: string, width: number, className?: string) => (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke={stroke} strokeWidth={width} strokeLinejoin="round" className={cn("absolute inset-0 size-full overflow-visible", animate && "transition-[clip-path] duration-700 ease-out [clip-path:inset(-4px)] motion-reduce:transition-none starting:[clip-path:inset(-4px_100%_-4px_-4px)]", className)}>
      <path d={solid} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <path d={dashed} strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
    </svg>
  )
  return index ? draw(strokes[index]!, 1.75) : <>{draw(edge, 3.5, "translate-y-[1.5px]")}{draw(strokes[0]!, 3)}</>
}

function LineKey({ index }: { index: number }) {
  return <span style={{ background: strokes[index], boxShadow: index ? undefined : `0 2px 0 ${edge}` }} className={cn("w-4 shrink-0 rounded-full", index ? "h-0.5" : "h-[3px]")} />
}
