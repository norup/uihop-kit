import { cn } from "@/lib/utils"

export type SparklineProps = {
  /** What is counted, such as "Lifts per week". Only screen readers get it, so the column needs a heading too. */
  label: string
  /** Oldest first, at equal steps. `null` is a missing value and leaves a gap. */
  values: readonly (number | null)[]
  format?: Intl.NumberFormatOptions
  locale?: string
  /** Replaces the whole text for screen readers, for example to translate it. */
  text?: string
  className?: string
}

/** The shape of a trend in one table cell. Put the newest number next to it as text. */
export function Sparkline({ label, values, format, locale = "en", text, className }: SparklineProps) {
  const known = values.filter((value) => value !== null)
  const low = Math.min(...known), high = Math.max(...known)
  const write = (value: number | undefined) => (value === undefined ? "" : new Intl.NumberFormat(locale, format).format(value))
  const words = text ?? (known.length ? `${label}: from ${write(known[0])} to ${write(known.at(-1))}, lowest ${write(low)}, highest ${write(high)}` : `${label}: no data`)

  const x = (index: number) => (values.length > 1 ? (index / (values.length - 1)) * 100 : 100)
  const y = (value: number) => (high > low ? 100 - ((value - low) / (high - low)) * 100 : 50)
  // A value alone between two gaps gets a line of no length, which the round ends turn into a dot.
  const path = values.map((value, i) => (value === null ? "" : `${values[i - 1] == null ? "M" : "L"}${x(i)} ${y(value)}${values[i - 1] == null ? "h0.01" : ""}`)).join("")
  const last = values.findLastIndex((value) => value !== null)
  const end = values[last]

  return (
    <span role="img" aria-label={words} dir="ltr" className={cn("inline-block h-6 w-24 px-1 py-1 align-middle text-foreground", className)}>
      <span className="relative block size-full">
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
          <path d={path} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="opacity-60" />
        </svg>
        {end != null && <span style={{ left: `${x(last)}%`, top: `${y(end)}%` }} className="absolute size-2 -translate-1/2 rounded-full bg-primary shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_60%,var(--foreground)),0_0_0_1.5px_var(--background)]" />}
      </span>
    </span>
  )
}
