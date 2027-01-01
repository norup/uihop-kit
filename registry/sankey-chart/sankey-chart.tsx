"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"
import { layoutSankey, type Link, type Node } from "./sankey-layout"

const english = { from: "From", to: "To", amount: "Amount", empty: "No data yet" }

export type SankeyChartProps = {
  /** What moves, such as "Where the income goes". */
  label: string
  /** How much goes from one thing to another. Names on the left, then names on the right. */
  links: readonly Link[]
  format?: Intl.NumberFormatOptions
  locale?: string
  /** Uncovers the ribbons once, from start to end. */
  animate?: boolean
  messages?: Partial<typeof english>
  className?: string
}

/** Where something comes from and where it goes. Press a name to follow it. */
export function SankeyChart({ label, links, format, locale = "en", animate, messages, className }: SankeyChartProps) {
  const t = { ...english, ...messages }
  const [chosen, setChosen] = useState<{ side: "from" | "to"; name: string } | null>(null)
  const numbers = new Intl.NumberFormat(locale, { ...(format?.style === "currency" && { trailingZeroDisplay: "stripIfInteger" }), ...format })
  const { left, right, ribbons, height } = layoutSankey(links)
  const known = chosen && ribbons.some((ribbon) => ribbon[chosen.side] === chosen.name)
  const now = known ? chosen : { side: "from" as const, name: left[0]?.name }

  const names = (side: "from" | "to", nodes: Node[]) => (
    <ul aria-label={t[side]} className="relative">
      {nodes.map((node) => {
        const on = now.side === side && now.name === node.name
        return (
          <li key={node.name} style={{ top: `${node.middle}rem` }} className="absolute inset-x-0 -translate-y-1/2">
            <button
              type="button"
              aria-pressed={on}
              onClick={() => setChosen({ side, name: node.name })}
              className={cn("block min-h-10 w-full rounded-md text-[0.8125rem] leading-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", side === "from" ? "text-end" : "text-start")}
            >
              <span className={cn("line-clamp-2 [overflow-wrap:anywhere]", on && "font-semibold")}>{node.name}</span>
              <span className="block text-muted-foreground tabular-nums">{numbers.format(node.value)}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
  const nodes = (list: Node[], x: number) => list.map((node) => <rect key={node.name} x={x} y={node.top} width={2} height={node.height} className="fill-foreground forced-colors:fill-[CanvasText]" />)

  return (
    <figure className={cn("w-full min-w-0 text-foreground", className)}>
      <figcaption className="text-sm leading-5 font-medium">{label}</figcaption>
      {!ribbons.length ? <p className="mt-3 rounded-xl bg-muted/60 px-4 py-10 text-center text-sm text-muted-foreground">{t.empty}</p> : (
        <>
          <div style={{ height: `${height}rem` }} className="mt-4 grid grid-cols-[minmax(0,5fr)_minmax(0,8fr)_minmax(0,5fr)] gap-x-2">
            {names("from", left)}
            <svg
              aria-hidden
              viewBox={`0 0 100 ${height}`}
              preserveAspectRatio="none"
              className={cn("size-full [clip-path:inset(0)] rtl:-scale-x-100", animate && "transition-[clip-path] duration-700 ease-out motion-reduce:transition-none starting:[clip-path:inset(0_100%_0_0)]")}
            >
              {ribbons.toSorted((a, b) => +(a[now.side] === now.name) - +(b[now.side] === now.name)).map(({ from, to, start, end, height: size }) => (
                <path
                  key={`${from}\n${to}`}
                  d={`M2 ${start}C50 ${start} 50 ${end} 98 ${end}V${end + size}C50 ${end + size} 50 ${start + size} 2 ${start + size}Z`}
                  className={(now.side === "from" ? from : to) === now.name ? "fill-primary forced-colors:fill-[Highlight]" : "fill-foreground/12 forced-colors:fill-[GrayText]"}
                />
              ))}
              {nodes(left, 0)}
              {nodes(right, 98)}
            </svg>
            {names("to", right)}
          </div>
          <div className="sr-only">
            <table>
              <caption>{label}</caption>
              <thead><tr><th scope="col">{t.from}</th><th scope="col">{t.to}</th><th scope="col">{t.amount}</th></tr></thead>
              <tbody>{ribbons.map(({ from, to, value }) => <tr key={`${from}\n${to}`}><td>{from}</td><td>{to}</td><td>{numbers.format(value)}</td></tr>)}</tbody>
            </table>
          </div>
        </>
      )}
    </figure>
  )
}
