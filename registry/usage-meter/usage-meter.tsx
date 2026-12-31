"use client"

import { useId, useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"
import { readUsage, writeAmount } from "./usage-rules"

const english = {
  left: (amount: string) => `${amount} left`,
  /** A fifth or less is left. */
  near: (amount: string) => `Only ${amount} left`,
  /** Some work has no price yet, so there may be less. */
  atMost: (amount: string) => `At most ${amount} left`,
  reached: "Nothing left",
  over: (amount: string) => `${amount} over the limit`,
  used: (amount: string) => `${amount} used`,
  usedOf: (amount: string, limit: string) => `${amount} of ${limit} used`,
  atLeast: (amount: string) => `at least ${amount}`,
  lessThan: (amount: string) => `less than ${amount}`,
  unknown: "Used amount not known",
  unpriced: (count: number) => (count === 1 ? "1 task has no price yet." : `${count} tasks have no price yet.`),
  next: (amount: string) => `The next step costs about ${amount}.`,
  /** For a step that costs less than the smallest coin. */
  nextTiny: (amount: string) => `The next step costs less than ${amount}.`,
  /** After a step that fits. */
  after: (amount: string) => `After it, ${amount} is left.`,
  afterNothing: "After it, nothing is left.",
  /** After a step that does not fit. */
  short: (amount: string) => `That is ${amount} more than you have.`,
  nextUnknown: "The cost of the next step is not known.",
  resets: (when: string) => `Starts again ${when}.`,
}

export type UsageMeterProps = {
  /** What is measured, such as "AI budget for January". */
  label: string
  /** Major units, such as 12.4 for €12.40. `null` when you cannot tell. */
  used: number | null
  /** Leave it out when there is no limit. */
  limit?: number | null
  /** What the next step will cost. `null` says that nobody knows. Leave it out when nothing is planned. */
  next?: number | null
  /** Finished work whose cost is not in `used` yet. */
  unpriced?: number
  /** ISO 4217 code, such as "EUR". Without it, the amounts are counts. */
  currency?: string
  /** For counts: the word after the number, by plural form, such as { one: "answer", other: "answers" }. */
  unit?: Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }
  /** When the limit starts again, such as "on 1 February". */
  resets?: string
  /** What the person can do, such as a button that raises the limit. */
  action?: ReactNode
  locale?: string
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

/** What is left, and if the next step fits. Its cost stands on the bar before it is spent, and sticks out over the end when it is too much. */
export function UsageMeter({ label, used, limit, next, unpriced = 0, currency, unit, resets, action, locale = "en", messages, className }: UsageMeterProps) {
  const t = { ...english, ...messages }
  const id = useId()
  const { level, left, over, short } = readUsage({ used, limit, next, unpriced })

  const write = (amount: number, round?: "down" | "up") => {
    const { text, tiny } = writeAmount(amount, { locale, currency, round })
    const word = unit && !currency ? ` ${unit[new Intl.PluralRules(locale).select(amount)] ?? unit.other}` : ""
    return (tiny ? t.lessThan(text) : text) + word
  }
  // "38 of 50 answers", not "38 answers of 50 answers".
  const bare = (amount: number) => { const { text, tiny } = writeAmount(amount, { locale, currency }); return tiny ? t.lessThan(text) : text }
  const spent = used === null || level === "unknown" ? "" : unpriced > 0 ? t.atLeast(limit == null ? write(used) : bare(used)) : limit == null ? write(used) : bare(used)

  const headline =
    level === "unknown" ? t.unknown
    : level === "open" ? t.used(spent)
    : over > 0 ? t.over(write(over, "up"))
    : level === "reached" ? t.reached
    : unpriced > 0 ? t.atMost(write(left ?? 0, "down"))
    : (level === "near" ? t.near : t.left)(write(left ?? 0, "down"))
  const planned = next != null && Number.isFinite(next) && next > 0 ? next : 0
  const step = writeAmount(planned, { locale, currency })
  const stays = left === null ? 0 : left - planned
  const plan = next === undefined || (next !== null && !planned) ? "" : next === null ? t.nextUnknown
    : [step.tiny ? t.nextTiny(step.text) : t.next(write(planned)), short ? t.short(write(short, "up")) : short === 0 ? (stays > 1e-9 ? t.after(write(stays, "down")) : t.afterNothing) : ""].filter(Boolean).join(" ")
  const notes = [unpriced > 0 && t.unpriced(unpriced), resets && t.resets(resets)].filter(Boolean).join(" ")

  // The bar is as long as the limit. What does not fit goes past its end.
  const known = level !== "unknown" && used !== null ? Math.max(used, 0) : 0
  const total = Math.max(limit ?? 0, known + planned) || 1
  const share = (amount: number) => `${(Math.max(amount, 0) / total) * 100}%`
  const beyond = limit != null && known + planned > limit + 1e-9

  // Speaks when it becomes tight, not after every cent.
  const [heard, setHeard] = useState({ level, words: "" })
  if (heard.level !== level) setHeard({ level, words: level === "near" || level === "reached" ? headline : "" })

  return (
    <section aria-labelledby={`${id}-label`} className={cn("w-full min-w-0 text-foreground", className)}>
      <p id={`${id}-label`} className="text-sm leading-5 text-muted-foreground [overflow-wrap:anywhere]">{label}</p>
      <div className="mt-0.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 tabular-nums">
        <p className="text-2xl leading-8 font-semibold tracking-[-0.03em] [overflow-wrap:anywhere]">{headline}</p>
        {limit != null && spent && <p className="text-sm leading-5 text-muted-foreground">{t.usedOf(spent, write(limit))}</p>}
      </div>
      {limit != null && (
        <div
          {...(level === "unknown" ? { "aria-hidden": true } : { role: "meter", "aria-labelledby": `${id}-label`, "aria-valuemin": 0, "aria-valuemax": Math.max(limit, 0), "aria-valuenow": Math.min(known, Math.max(limit, 0)), "aria-valuetext": headline })}
          className="relative mt-3 h-6"
        >
          <span style={{ width: share(limit) }} className={cn("absolute start-0 top-1.5 h-3 rounded-[4px] border border-input", level === "unknown" ? "border-dashed" : "bg-muted")} />
          {known > 0 && <span style={{ width: share(known) }} className={cn("absolute start-0 top-1.5 h-3 min-w-1 rounded-[4px] transition-[width] duration-200 motion-reduce:transition-none", level === "reached" ? "bg-foreground" : "bg-primary shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_60%,black)]", unpriced > 0 && "rounded-e-none")} />}
          {planned > 0 && level !== "unknown" && (
            <span
              style={{ insetInlineStart: share(known), width: share(planned) }}
              className={cn(
                "absolute top-0 h-4 min-w-2 rounded-[4px] border bg-background transition-[width,inset-inline-start] duration-200 motion-reduce:transition-none",
                beyond ? "border-destructive shadow-[0_4px_0_color-mix(in_oklab,var(--destructive)_60%,var(--background))]" : "border-foreground shadow-[0_4px_0_color-mix(in_oklab,var(--input)_70%,var(--background))]"
              )}
            />
          )}
          {/* The end of the limit, once something goes past it. */}
          {beyond && <span style={{ insetInlineStart: share(limit) }} className="absolute -top-1 -bottom-1 w-0.5 bg-foreground" />}
        </div>
      )}
      {plan && <p className={cn("mt-2 text-sm leading-5", short ? "font-medium text-destructive" : "text-foreground")}>{plan}</p>}
      {notes && <p className={cn("text-sm leading-5 text-muted-foreground", plan ? "mt-0.5" : "mt-2")}>{notes}</p>}
      {action && <div className="mt-3 flex flex-wrap gap-2">{action}</div>}
      <p role="status" className="sr-only">{heard.words}</p>
    </section>
  )
}
