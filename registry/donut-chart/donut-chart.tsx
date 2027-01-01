import { cn } from "@/lib/utils"
import { slicePath, toSlices, type Part, type Slice } from "./donut-parts"

const english = { other: (count: number) => `Other, ${count} parts`, total: "Total", empty: "No data yet" }

export type DonutChartProps = {
  /** What the whole is, such as "Income by job in December". */
  label: string
  /** In any order. They are sorted, and more than five are grouped. */
  parts: readonly Part[]
  /** The name of the part that matters. It gets the colour and the centre. Default: the largest. */
  main?: string
  /** Such as { style: "currency", currency: "EUR" }. */
  format?: Intl.NumberFormatOptions
  locale?: string
  /** The ring turns into place once. */
  animate?: boolean
  messages?: Partial<typeof english>
  className?: string
}

const mix = (share: number) => `color-mix(in oklab, var(--foreground) ${share}%, var(--background))`
const greys = [82, 68, 57, 48].map(mix)

/** Parts of a whole. The ring shows the split, and the table beside it has every number. */
export function DonutChart({ label, parts, main, format, locale = "en", animate, messages, className }: DonutChartProps) {
  const t = { ...english, ...messages }
  const numbers = new Intl.NumberFormat(locale, { ...(format?.style === "currency" && { trailingZeroDisplay: "stripIfInteger" }), ...format })
  // Never "100%" for a part that is not everything, and never "0%" for one that is something.
  const writeShare = ({ from, to }: Slice) => {
    const share = to - from
    return new Intl.NumberFormat(locale, { style: "percent", ...(share < 0.01 && { maximumSignificantDigits: 1 }), roundingMode: share > 0.99 && share < 0.9999 ? "trunc" : "halfExpand" }).format(share)
  }

  const { total, slices } = toSlices(parts, main)
  const whole = slices.some((slice) => slice.to > 0)
  const chosen = whole ? (slices.find((slice) => !slice.inside && slice.name === main) ?? slices[0]!) : undefined
  let grey = 0
  const looks = slices.map((slice) => ({
    slice,
    chosen: slice === chosen,
    fill: slice === chosen ? "var(--primary)" : slice.inside ? "var(--background)" : greys[grey++],
    stroke: slice === chosen ? "color-mix(in oklab, var(--primary) 60%, var(--foreground))" : slice.inside ? "var(--input)" : "none",
  }))

  return (
    <div className={cn("@container w-full min-w-0 text-sm leading-5 text-foreground", className)}>
      <div className="grid grid-cols-1 items-center gap-x-10 gap-y-6 @lg:grid-cols-[auto_minmax(0,1fr)]">
        <div aria-hidden className="relative mx-auto aspect-square w-48 max-w-full">
          <svg viewBox="-96 -96 192 192" fillRule="evenodd" className={cn("size-full", animate && "transition-[rotate,opacity] duration-500 ease-out motion-reduce:transition-none starting:-rotate-90 starting:opacity-0")}>
            {!whole && <path d={slicePath({ from: 0, to: 1 }, 64, 90, 0)} className="fill-muted" />}
            {/* The part that matters is also thicker, so it stands out without colour. */}
            {looks.map(({ slice, chosen, fill, stroke }, i) => slice.to > slice.from && <path key={i} d={slicePath(slice, 64, chosen ? 95 : 88, 3)} fill={fill} stroke={stroke} />)}
          </svg>
          <div className="absolute inset-[19%] flex flex-col items-center justify-center text-center">
            {chosen ? (
              <>
                <span className="text-3xl leading-9 font-semibold tracking-[-0.03em]">{writeShare(chosen)}</span>
                <span className="line-clamp-2 max-w-full text-[0.8125rem] leading-4 [overflow-wrap:anywhere]">{chosen.name}</span>
              </>
            ) : slices.length ? (
              <span className="max-w-full text-xl font-semibold tracking-[-0.03em] [overflow-wrap:anywhere]">{numbers.format(total)}</span>
            ) : (
              <span className="text-muted-foreground">{t.empty}</span>
            )}
          </div>
        </div>
        {/* The roles stay because some browsers forget them when a table is laid out as a grid. */}
        <table role="table" className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto_auto] gap-x-1 @[15rem]:gap-x-2 @sm:gap-x-3">
          <caption className="col-span-full pb-2 text-start font-medium">{label}</caption>
          <tbody role="rowgroup" className="contents">
            {looks.map(({ slice, chosen, fill, stroke }, i) => (
              <tr role="row" key={i} className={cn("col-span-full grid grid-cols-subgrid border-t border-border py-2 *:font-normal", chosen && "*:font-medium")}>
                <th role="rowheader" scope="row" className="col-span-2 grid grid-cols-subgrid text-start @max-[15rem]:col-span-full">
                  {/* The key is the slice itself, at its own place on a small ring. */}
                  <svg aria-hidden viewBox="-11 -11 22 22" fillRule="evenodd" className="size-5">
                    <path d={slicePath({ from: 0, to: 1 }, 5.5, 10, 0)} className="fill-muted" />
                    {slice.to > slice.from && <path d={slicePath(slice, 5.5, 10, 0)} fill={fill} stroke={stroke} />}
                  </svg>
                  {slice.inside ? (
                    <details className="min-w-0 @max-[15rem]:col-span-3">
                      <summary className="rounded-sm outline-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">{t.other(slice.inside.length)}</summary>
                      <ul className="mt-1 text-[0.8125rem] text-muted-foreground">
                        {slice.inside.map((part, n) => <li key={n} className="flex flex-wrap gap-x-2 py-0.5"><span className="min-w-0 [overflow-wrap:anywhere]">{part.name}</span><span className="tabular-nums">{numbers.format(part.value)}</span></li>)}
                      </ul>
                    </details>
                  ) : <span className="min-w-0 [overflow-wrap:anywhere] @max-[15rem]:col-span-3">{slice.name}</span>}
                </th>
                <td role="cell" className="col-start-3 text-end tabular-nums">{numbers.format(slice.value)}</td>
                <td role="cell" className="text-end @[15rem]:min-w-9 text-muted-foreground tabular-nums">{whole && writeShare(slice)}</td>
              </tr>
            ))}
          </tbody>
          {slices.length > 1 && (
            <tfoot role="rowgroup" className="contents">
              <tr role="row" className="col-span-full grid grid-cols-subgrid border-t border-input py-2">
                <th role="rowheader" scope="row" className="col-span-2 text-start font-normal @max-[15rem]:col-span-full">{t.total}</th>
                <td role="cell" className="col-start-3 text-end font-medium tabular-nums">{numbers.format(total)}</td>
                <td role="cell" />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  )
}
