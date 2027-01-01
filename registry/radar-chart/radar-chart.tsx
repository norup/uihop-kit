import { cn } from "@/lib/utils"

export type RadarChartProps = {
  /** What is judged, such as "Hull survey of Kestrel". */
  label: string
  /** Three to eight qualities, all on the same scale. Short names. */
  axes: readonly string[]
  /** The end of the scale, such as 5 or 100. It starts at zero. */
  max: number
  /** One shape, or two to compare. The first is the one that matters. One value for each axis. */
  shapes: readonly { name: string; values: readonly number[] }[]
  format?: Intl.NumberFormatOptions
  locale?: string
  /** The shapes grow once from the centre. */
  animate?: boolean
  className?: string
}

/** A profile: strong here, weak there. The table below it has every number. */
export function RadarChart({ label, axes, max, shapes, format, locale = "en", animate, className }: RadarChartProps) {
  const numbers = new Intl.NumberFormat(locale, format)
  // Rounded, so the server and the browser write the same path.
  const spot = (index: number, share: number): [number, number] => {
    const angle = (index / axes.length) * 2 * Math.PI - Math.PI / 2
    return [Math.cos(angle) * share * 100, Math.sin(angle) * share * 100].map((n) => Number(n.toFixed(2))) as [number, number]
  }
  const shape = (share: (index: number) => number) => `M${axes.map((_, i) => spot(i, share(i)).join(" ")).join("L")}Z`
  const grow = animate && "origin-[0_0] transition-[scale,opacity] duration-500 ease-out motion-reduce:transition-none starting:scale-0 starting:opacity-0"

  return (
    <div className={cn("w-full min-w-0 text-sm leading-5 text-foreground", className)}>
      <div aria-hidden dir="ltr" className="relative mx-auto aspect-[5/4] w-full max-w-96">
        <svg viewBox="-150 -120 300 240" className="absolute inset-0 size-full overflow-visible">
          {[0.25, 0.5, 0.75, 1].map((ring) => <path key={ring} d={shape(() => ring)} fill="none" strokeWidth={1} vectorEffect="non-scaling-stroke" className={ring === 1 ? "stroke-input" : "stroke-border"} />)}
          {axes.map((_, i) => { const [x, y] = spot(i, 1); return <path key={i} d={`M0 0L${x} ${y}`} strokeWidth={1} vectorEffect="non-scaling-stroke" className="stroke-border" /> })}
          {shapes.slice(0, 2).map(({ values }, i) => (
            <path
              key={i}
              d={shape((axis) => Math.min(Math.max((values[axis] ?? 0) / max, 0), 1))}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeDasharray={i ? "5 4" : undefined}
              vectorEffect="non-scaling-stroke"
              style={i ? { fill: "none", stroke: "var(--foreground)" } : { fill: "color-mix(in oklab, var(--primary) 55%, transparent)", stroke: "color-mix(in oklab, var(--primary) 60%, var(--foreground))" }}
              className={cn(grow)}
            />
          ))}
        </svg>
        {axes.map((name, i) => {
          const [x, y] = spot(i, 1.08)
          const side = Math.abs(x) < 20 ? "-50%" : x > 0 ? "0%" : "-100%"
          return <span key={i} style={{ left: `${50 + x / 3}%`, top: `${50 + y / 2.4}%`, translate: `${side} ${y < -90 ? "-85%" : y > 90 ? "-15%" : "-50%"}` }} className={cn("absolute max-w-[24%] text-[0.8125rem] leading-4 text-balance text-muted-foreground [overflow-wrap:anywhere]", side === "-50%" ? "max-w-[50%] text-center" : x < 0 && "text-right")}>{name}</span>
        })}
      </div>
      <table className="mt-4 w-full">
        <caption className="pb-2 text-start font-medium">{label}</caption>
        <thead>
          <tr className="text-muted-foreground *:pb-2 *:font-normal">
            <td />
            {shapes.slice(0, 2).map((one, i) => (
              <th key={i} scope="col" className="ps-3 text-end align-bottom [overflow-wrap:anywhere]">
                <span aria-hidden className={cn("me-2 inline-block w-4 align-middle", i ? "border-t-2 border-dashed border-foreground" : "h-3 rounded-[3px] bg-primary forced-color-adjust-none shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_60%,var(--foreground))]")} />{one.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {axes.map((name, i) => (
            <tr key={i} className="border-t border-border *:py-2">
              <th scope="row" className="text-start font-normal [overflow-wrap:anywhere]">{name}</th>
              {shapes.slice(0, 2).map((one, n) => <td key={n} className={cn("ps-3 text-end tabular-nums", !n && "font-medium")}>{one.values[i] === undefined ? "" : numbers.format(one.values[i])}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
