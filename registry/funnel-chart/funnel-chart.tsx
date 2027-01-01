import { cn } from "@/lib/utils"

const english = {
  loss: (lost: string, before: string, step: string) => `${lost} of ${before} stop before “${step}”`,
  noLoss: "Nobody leaves between these steps",
  empty: "Nobody has started yet",
  step: "Step",
  count: "People",
  change: "Change",
}

export type FunnelChartProps = {
  /** What people go through, such as "Booking a berth, December". */
  label: string
  /** In the order people take them. `value` is how many reached the step. */
  steps: readonly { name: string; value: number }[]
  /** Replaces any text, for example to translate it. */
  messages?: Partial<typeof english>
  locale?: string
  className?: string
}

/** Steps people go through. The people who left at the worst step are the only thing in colour. */
export function FunnelChart({ label, steps, messages, locale = "en", className }: FunnelChartProps) {
  const t = { ...english, ...messages }
  const numbers = new Intl.NumberFormat(locale)
  // Never "−100%" when somebody is left, and never "0%" when somebody has gone.
  const writeChange = (change: number) =>
    new Intl.NumberFormat(locale, { style: "percent", signDisplay: "exceptZero", ...(Math.abs(change) < 0.01 && { maximumSignificantDigits: 1 }), roundingMode: change > -1 && change < -0.99 ? "trunc" : "halfExpand" }).format(change)

  const most = Math.max(0, ...steps.map((step) => step.value))
  const losses = steps.map((step, i) => (i ? steps[i - 1]!.value - step.value : 0))
  const biggest = Math.max(0, ...losses)
  const worst = biggest ? losses.indexOf(biggest) : -1
  const width = (value: number) => `${(value / most) * 100}%`

  return (
    <div className={cn("@container w-full min-w-0 text-foreground", className)}>
      <p className="text-sm leading-5 text-muted-foreground">{label}</p>
      <p className="mt-1 max-w-[34ch] text-xl leading-7 font-semibold tracking-[-0.02em] text-balance [overflow-wrap:anywhere]">
        {!most ? t.empty : worst < 0 ? steps.length > 1 && t.noLoss : t.loss(numbers.format(biggest), numbers.format(steps[worst - 1]!.value), steps[worst]!.name)}
      </p>
      {/* The roles stay because some browsers forget them when a table is laid out as a grid. */}
      {steps.length > 0 && (
        <table role="table" aria-label={label} className="mt-4 grid w-full grid-cols-[minmax(0,1fr)_auto_auto] gap-x-4 text-sm leading-5 @lg:grid-cols-[fit-content(36%)_minmax(0,1fr)_auto_auto]">
          <thead role="rowgroup" className="contents">
            <tr role="row" className="col-span-full grid grid-cols-subgrid pb-1 text-[0.8125rem] text-muted-foreground *:font-normal">
              <th role="columnheader" scope="col" className="text-start @lg:col-span-2">{t.step}</th>
              <th role="columnheader" scope="col" className="text-end">{t.count}</th>
              <th role="columnheader" scope="col" className="text-end">{t.change}</th>
            </tr>
          </thead>
          <tbody role="rowgroup" className="contents">
            {steps.map(({ name, value }, i) => (
              <tr role="row" key={i} className="col-span-full grid grid-cols-subgrid items-center">
                <th role="rowheader" scope="row" className={cn("py-2 text-start font-normal [overflow-wrap:anywhere] @max-lg:pb-0.5 @max-[15rem]:col-span-full", i === worst && "font-medium")}>{name}</th>
                <td role="cell" className="contents">
                  <span aria-hidden className="flex h-7 @max-lg:order-last @max-lg:col-span-full">
                    {value > 0 && <span style={{ width: width(value) }} className="min-w-0.5 shrink-0 bg-foreground/35 forced-colors:bg-[CanvasText]" />}
                    {/* The people who left since the step before: the rest of the bar above. */}
                    {losses[i]! > 0 && (
                      <span
                        style={{ width: width(losses[i]!) }}
                        className={cn("min-w-0.5 rounded-e-[4px] border", i === worst ? "border-[color-mix(in_oklab,var(--primary)_60%,var(--foreground))] bg-primary forced-colors:bg-[Highlight]" : "border-dashed border-input")}
                      />
                    )}
                  </span>
                  <span className="text-end font-medium tabular-nums @max-lg:col-start-2 @max-lg:self-start @max-lg:pt-2">{numbers.format(value)}</span>
                </td>
                <td role="cell" className={cn("min-w-12 text-end tabular-nums @max-lg:self-start @max-lg:pt-2", i === worst ? "font-medium" : "text-muted-foreground")}>
                  {i > 0 && steps[i - 1]!.value > 0 && writeChange(-losses[i]! / steps[i - 1]!.value)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
