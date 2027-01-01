import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export type BarChartProps = {
  /** What is compared, such as "Hours by job". */
  label: string
  /** Shown in this order. `null` means the value is not known, which is not zero. */
  rows: readonly { name: string; value: number | null }[]
  /** Such as { style: "currency", currency: "EUR" }. */
  format?: Intl.NumberFormatOptions
  locale?: string
  /** In place of a value that is not known. */
  missing?: string
  /** In place of the bars when there are no rows. */
  empty?: ReactNode
  /** The bars grow once from the zero line. */
  animate?: boolean
  className?: string
}

/** Compares values. It is a real table, so every number can be seen, read out and copied. */
export function BarChart({ label, rows, format, locale = "en", missing = "No data", empty = "No data yet", animate, className }: BarChartProps) {
  const write = new Intl.NumberFormat(locale, { ...(format?.style === "currency" && { trailingZeroDisplay: "stripIfInteger" }), ...format })
  const known = rows.map((row) => row.value ?? 0)
  const low = Math.min(0, ...known), high = Math.max(0, ...known)
  const share = (value: number) => `${(value / (high - low || 1)) * 100}%`
  const zero = share(-low)

  if (!rows.length) return (
    <div className={cn("w-full min-w-0 text-sm text-foreground", className)}>
      <p className="pb-3 leading-5 font-medium">{label}</p>
      <div className="rounded-xl bg-muted/60 px-4 py-10 text-center text-muted-foreground">{empty}</div>
    </div>
  )
  return (
    <div className={cn("@container w-full min-w-0 text-foreground", className)}>
      {/* The roles stay because some browsers forget them when a table is laid out as a grid. */}
      <table role="table" className="grid w-full grid-cols-[minmax(0,1fr)_auto] gap-x-4 text-sm leading-5 @md:grid-cols-[fit-content(42%)_minmax(0,1fr)_auto]">
        <caption className="col-span-full pb-3 text-start font-medium">{label}</caption>
        <tbody role="rowgroup" className="contents">
          {rows.map(({ name, value }, index) => (
            <tr role="row" key={index} className="col-span-full grid grid-cols-subgrid items-center">
              <th role="rowheader" scope="row" className="py-1.5 text-start font-normal [overflow-wrap:anywhere] @max-md:pb-0.5">{name}</th>
              <td role="cell" className="contents">
                <span aria-hidden className="relative h-9 self-stretch @max-md:order-last @max-md:col-span-full @max-md:h-7 @md:h-full @md:min-h-9">
                  <span style={{ insetInlineStart: zero }} className="absolute inset-y-0 w-px bg-input" />
                  {value !== null && value !== 0 && (
                    <span
                      style={{ insetInlineStart: value < 0 ? share(value - low) : zero, width: share(Math.abs(value)) }}
                      className={cn(
                        "absolute h-4 min-w-0.5 @max-md:top-1 @md:top-[calc(50%-0.5rem)]",
                        value < 0 ? "rounded-s-[4px] bg-foreground forced-colors:bg-[CanvasText]" : "rounded-e-[4px] bg-primary forced-colors:bg-[Highlight] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_60%,var(--foreground))]",
                        animate && ["transition-[scale] duration-500 ease-out motion-reduce:transition-none starting:scale-x-0", value < 0 ? "origin-right rtl:origin-left" : "origin-left rtl:origin-right"]
                      )}
                    />
                  )}
                </span>
                <span className={cn("text-end tabular-nums @max-md:self-start @max-md:pt-1.5", value === null ? "text-muted-foreground" : "font-medium")}>{value === null ? missing : write.format(value)}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
