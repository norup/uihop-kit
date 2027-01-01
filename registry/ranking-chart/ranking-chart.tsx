import { cn } from "@/lib/utils"

export type RankingChartProps = {
  /** What decides the place, such as "Hours this month". */
  label: string
  /** In any order, with a different name for each. Values of zero or more. */
  rows: readonly { name: string; value: number }[]
  format?: Intl.NumberFormatOptions
  locale?: string
  empty?: string
  className?: string
}

/** Who is ahead. When the numbers change, rows move to their new place, so people see who passed whom. */
export function RankingChart({ label, rows, format, locale = "en", empty = "No data yet", className }: RankingChartProps) {
  const numbers = new Intl.NumberFormat(locale, { ...(format?.style === "currency" && { trailingZeroDisplay: "stripIfInteger" }), ...format })
  const ranked = rows.toSorted((a, b) => b.value - a.value)
  const most = Math.max(0, ...rows.map((row) => row.value)) || 1
  const move = "duration-500 ease-in-out motion-reduce:transition-none"

  return (
    <div className={cn("w-full min-w-0 text-sm text-foreground", className)}>
      <p aria-hidden className="pb-3 leading-5 font-medium">{label}</p>
      {!rows.length && <p className="rounded-xl bg-muted/60 px-4 py-10 text-center text-muted-foreground">{empty}</p>}
      {/* The rows keep their order in the page and only move on screen. The list below is in the real order. */}
      <div aria-hidden style={{ height: `${rows.length * 3.25}rem` }} className="relative">
        {rows.toSorted((a, b) => (a.name < b.name ? -1 : 1)).map((row) => {
          const place = ranked.indexOf(row)
          return (
            <div key={row.name} style={{ translate: `0 ${place * 3.25}rem`, zIndex: place ? undefined : 1 }} className={cn("absolute inset-x-0 top-0 h-13 bg-background transition-[translate]", move)}>
              <div className="flex gap-4 leading-5">
                <span title={row.name} className={cn("min-w-0 flex-1 truncate", !place && "font-medium")}>{row.name}</span>
                <span className="font-medium tabular-nums">{numbers.format(row.value)}</span>
              </div>
              <div className="mt-1 h-4">
                <div
                  style={{ scale: `${Math.max(row.value, 0) / most} 1` }}
                  className={cn("size-full origin-left rounded-[4px] transition-[scale,background-color] rtl:origin-right", move, place ? "bg-foreground/25 forced-colors:bg-[CanvasText]" : "bg-primary forced-colors:bg-[Highlight] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_60%,var(--foreground))]")}
                />
              </div>
            </div>
          )
        })}
      </div>
      <ol aria-label={label} className="sr-only">{ranked.map((row) => <li key={row.name}>{row.name}: {numbers.format(row.value)}</li>)}</ol>
    </div>
  )
}
