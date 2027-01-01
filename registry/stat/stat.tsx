import { useId, type ReactNode } from "react"

import { cn } from "@/lib/utils"

const english = {
  better: "Better.",
  worse: "Worse.",
  /** `before` is your own text, such as "in November". */
  up: (by: string, from: string, before: string) => `Up ${by} from ${from} ${before}.`,
  down: (by: string, from: string, before: string) => `Down ${by} from ${from} ${before}.`,
  same: (before: string) => `Same as ${before}.`,
  /** From 40% to 43% is 3 points, not 3%. */
  points: (count: string) => (count === "1" ? "1 point" : `${count} points`),
  first: "Nothing to compare with yet.",
  unknown: "Not known",
}

export type StatProps = {
  label: string
  /** `null` when nobody knows. Zero is a number. */
  value: number | null
  /** The same thing earlier. `null` when there was no earlier time. Leave it out to show no change. */
  previous?: number | null
  /** When that was, so that it fits after "Up 6 from 32": "in November". Compare equal lengths of time. */
  before?: string
  /** Which direction is good news. Leave it out when neither is, and no judgement is shown. */
  goodWhen?: "up" | "down"
  /** For Intl.NumberFormat, such as { style: "currency", currency: "EUR", maximumFractionDigits: 0 }. */
  format?: Intl.NumberFormatOptions
  /** Why it changed, or what to do about it. */
  children?: ReactNode
  locale?: string
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

/** One number and what became of it. The two bars show then and now at their true size, so a small change looks small. */
export function Stat({ label, value, previous, before = "before", goodWhen, format, children, locale = "en", messages, className }: StatProps) {
  const t = { ...english, ...messages }
  const id = useId()
  const number = new Intl.NumberFormat(locale, format)
  const percent = format?.style === "percent"
  // Compare what people see. Two numbers that look equal must not be "Up 0".
  const scale = 10 ** ((number.resolvedOptions().maximumFractionDigits ?? 0) + (percent ? 2 : 0))
  const round = (n: number) => Math.round(n * scale) / scale

  const now = value === null ? null : round(value)
  const then = previous == null ? null : round(previous)
  const compared = now !== null && then !== null
  const change = compared ? round(now - then) : 0
  const size = Math.abs(change)
  const by = percent ? t.points(new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(size * 100)) : number.format(size)
  const sentence = compared
    ? change === 0 ? t.same(before) : (change > 0 ? t.up : t.down)(by, number.format(then), before)
    : now !== null && previous === null ? t.first : ""
  const verdict = !change || !goodWhen ? "" : (change > 0) === (goodWhen === "up") ? "better" : "worse"

  return (
    <div role="group" aria-labelledby={id} className={cn("w-full min-w-0 text-foreground [overflow-wrap:anywhere]", className)}>
      <p id={id} className="text-sm leading-5 text-muted-foreground">{label}</p>
      <div className="mt-1 flex flex-wrap items-end gap-x-3">
        <p className={cn("text-3xl leading-9 font-semibold tracking-[-0.035em] tabular-nums [overflow-wrap:normal]", now === null && "text-muted-foreground")}>
          {now === null ? t.unknown : number.format(now)}
        </p>
        {compared && <ThenAndNow then={then} now={now} />}
      </div>
      {sentence && (
        <p className="mt-2 text-sm leading-5 text-pretty">
          {verdict && <strong className={cn("font-semibold", verdict === "worse" && "text-destructive")}>{t[verdict]} </strong>}
          {sentence}
        </p>
      )}
      {children && <div className="mt-0.5 text-sm leading-5 text-muted-foreground">{children}</div>}
    </div>
  )
}

/** Both bars start at zero, also when a number is below it. */
function ThenAndNow({ then, now }: { then: number; now: number }) {
  const low = Math.min(then, now, 0)
  const span = Math.max(then, now, 0) - low || 1
  const place = (n: number) => ({ height: `${(Math.abs(n) / span) * 100}%`, bottom: `${((Math.min(n, 0) - low) / span) * 100}%` })
  return (
    <span aria-hidden className="relative mb-1 h-8 w-7 shrink-0">
      <span style={place(then)} className="absolute start-0 min-h-0.5 w-3 rounded-[3px] border border-input bg-muted" />
      <span style={place(now)} className="absolute end-0 min-h-0.5 w-3 rounded-[3px] bg-primary forced-colors:bg-[Highlight] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_60%,black)]" />
      {low < 0 && <span style={{ bottom: `${(-low / span) * 100}%` }} className="absolute -inset-x-1 h-px bg-foreground" />}
    </span>
  )
}
