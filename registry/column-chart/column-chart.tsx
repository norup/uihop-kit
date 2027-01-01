"use client"

import { useState } from "react"

import { axisTicks } from "@/components/ui/chart-scale"
import { cn } from "@/lib/utils"

const english = { missing: "No data", empty: "No data yet", group: "Group" }

export type ColumnChartProps = {
  /** What is compared, such as "Lifts per quarter". */
  label: string
  /** Short names, in the order they are shown. For long names use BarChart. */
  groups: readonly string[]
  /** One to three. The first is the one that matters. `null` is not known, which is not zero. */
  series: readonly { name: string; values: readonly (number | null)[] }[]
  /** Puts the series on top of each other. Only for parts of one total. */
  stacked?: boolean
  format?: Intl.NumberFormatOptions
  locale?: string
  /** The columns grow once from the zero line. */
  animate?: boolean
  messages?: Partial<typeof english>
  className?: string
}

const edge = "color-mix(in oklab, var(--primary) 60%, var(--foreground))"
const fills = ["var(--primary)", "var(--foreground)", "color-mix(in oklab, var(--foreground) 45%, var(--background))"]
// Windows high contrast removes our colours, so the columns take the ones of the person.
const forced = ["forced-colors:bg-[Highlight]!", "forced-colors:bg-[CanvasText]!", "forced-colors:bg-[GrayText]!"]

/** Compares two or three things in each group, side by side or stacked. */
export function ColumnChart({ label, groups, series, stacked, format, locale = "en", animate, messages, className }: ColumnChartProps) {
  const t = { ...english, ...messages }
  const [chosen, setChosen] = useState<number | null>(null)
  const numbers = new Intl.NumberFormat(locale, { ...(format?.style === "currency" && { trailingZeroDisplay: "stripIfInteger" }), ...format })
  const write = (value: number | null | undefined) => (value == null ? t.missing : numbers.format(value))

  const columns = groups.map((_, group) => {
    let up = 0, down = 0
    return series.map(({ values }) => {
      const value = values[group]
      if (value == null) return null
      if (!stacked) return { from: Math.min(value, 0), to: Math.max(value, 0) }
      if (value < 0) return { from: (down += value), to: down - value }
      return { from: up, to: (up += value) }
    })
  })
  const empty = columns.every((column) => column.every((bar) => bar === null))
  const ticks = axisTicks(columns.flat().flatMap((bar) => (bar ? [bar.from, bar.to] : [])))
  const low = ticks[0]!, high = ticks.at(-1)!
  const y = (value: number) => ((high - value) / (high - low)) * 100
  const at = Math.min(chosen ?? groups.length - 1, groups.length - 1)

  return (
    <figure className={cn("w-full min-w-0 text-foreground", className)}>
      <figcaption className="text-sm leading-5 text-muted-foreground">{label}{!empty && <span aria-hidden>, {groups[at]}</span>}</figcaption>
      {!empty && (
        <div aria-hidden className="mt-1 flex flex-wrap gap-x-6 gap-y-2">
          {series.map((one, i) => (
            <div key={i} className="min-w-0">
              <p className="flex items-center gap-2 text-sm leading-5"><span style={{ background: fills[i], boxShadow: i ? undefined : `inset 0 0 0 1px ${edge}` }} className={cn("size-3 shrink-0 rounded-[3px]", forced[i])} /><span className="min-w-0 [overflow-wrap:anywhere]">{one.name}</span></p>
              <p className={cn("text-xl leading-8 font-semibold tracking-[-0.03em] tabular-nums", one.values[at] == null && "text-muted-foreground")}>{write(one.values[at])}</p>
            </div>
          ))}
        </div>
      )}
      <div className={cn("mt-4 grid grid-cols-[auto_minmax(0,1fr)] pt-1 text-[0.8125rem] leading-5 text-muted-foreground tabular-nums", !empty && "gap-x-3")}>
        <div aria-hidden className="grid h-48">
          {!empty && ticks.map((tick) => <span key={tick} style={{ top: `${y(tick)}%` }} className="relative col-start-1 row-start-1 h-0 self-start text-end"><span className="relative -top-2.5">{numbers.format(tick)}</span></span>)}
        </div>
        <div className="relative rounded-sm outline-offset-4 outline-ring has-focus-visible:outline-2">
          <div aria-hidden className="relative h-48">
            {ticks.map((tick) => <span key={tick} style={{ top: `${y(tick)}%` }} className={cn("absolute inset-x-0 h-px", tick === 0 ? "bg-input" : "bg-border")} />)}
            {empty ? <p className="absolute inset-0 grid place-items-center text-sm">{t.empty}</p> : (
              <div className="absolute inset-0 flex" onPointerLeave={(event) => { if (event.pointerType === "mouse") setChosen(null) }}>
                {columns.map((column, group) => (
                  <div key={group} onPointerEnter={() => setChosen(group)} onPointerDown={() => setChosen(group)} className="relative flex min-w-0 flex-1 justify-center gap-0.5 px-1.5">
                    {group === at && <span className="absolute inset-x-0.5 inset-y-0 rounded-md bg-foreground/6" />}
                    {column.map((bar, i) => (
                      <span key={i} className={cn("max-w-8", stacked ? "absolute inset-y-0 w-3/5" : "relative min-w-0 flex-1")}>
                        {bar && bar.to > bar.from && (
                          <span
                            style={{ top: `${y(bar.to)}%`, height: `${y(bar.from) - y(bar.to)}%`, transformOrigin: `50% ${bar.from < 0 ? 0 : 100}%`, background: fills[i], boxShadow: i ? undefined : `inset 0 0 0 1px ${edge}` }}
                            className={cn("absolute inset-x-0", forced[i], !stacked && (bar.from < 0 ? "rounded-b-[4px]" : "rounded-t-[4px]"), animate && "transition-[scale] duration-500 ease-out motion-reduce:transition-none starting:scale-y-0")}
                          />
                        )}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
          {!empty && (
            <>
              <div aria-hidden className="mt-2 flex">{groups.map((name, i) => <span key={i} className={cn("min-w-0 flex-1 truncate px-0.5 text-center", i === at && "font-medium text-foreground")}>{name}</span>)}</div>
              <input
                type="range" className="sr-only" aria-label={label} min={0} max={groups.length - 1} value={at}
                aria-valuetext={`${groups[at]}: ${series.map((one) => `${one.name} ${write(one.values[at])}`).join("; ")}`}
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
            <thead><tr><th scope="col">{t.group}</th>{series.map((one, i) => <th key={i} scope="col">{one.name}</th>)}</tr></thead>
            <tbody>{groups.map((name, i) => <tr key={i}><th scope="row">{name}</th>{series.map((one, n) => <td key={n}>{write(one.values[i])}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
    </figure>
  )
}
