export type UsageInput = {
  used: number | null
  limit?: number | null
  next?: number | null
  unpriced?: number
}

/** `unknown`: the used amount is not known. `open`: there is no limit. `near`: a fifth or less is left. */
export type UsageLevel = "unknown" | "open" | "fine" | "near" | "reached"

export type Usage = {
  level: UsageLevel
  /** Never below zero. `null` without a limit or a known amount. */
  left: number | null
  /** How far the used amount is past the limit. */
  over: number
  /** What is missing for the next step. Zero when it fits, `null` when nobody can tell. */
  short: number | null
}

const number = (value: number | null | undefined) => (typeof value === "number" && Number.isFinite(value) ? value : null)
// 0.1 + 0.2 must not be more than 0.3.
const clean = (value: number) => Math.round(value * 1e9) / 1e9

export function readUsage({ used: givenUsed, limit: givenLimit, next: givenNext, unpriced = 0 }: UsageInput): Usage {
  const used = number(givenUsed)
  const limit = number(givenLimit)
  const next = number(givenNext)
  if (used === null) return { level: "unknown", left: null, over: 0, short: null }
  if (limit === null) return { level: "open", left: null, over: 0, short: null }
  const rest = clean(limit - used)
  const missing = next === null ? null : Math.max(0, clean(next - rest))
  return {
    level: rest <= 0 ? "reached" : rest <= limit * 0.2 ? "near" : "fine",
    left: Math.max(rest, 0),
    over: Math.max(-rest, 0),
    // Work without a price is already spent. It can only make the missing amount larger.
    short: missing === 0 && unpriced > 0 ? null : missing,
  }
}

/** Money for people. Rounds what is left down, and never writes a small amount as zero. */
export function writeAmount(amount: number, options: { locale: string; currency?: string; round?: "down" | "up" }) {
  const { locale, currency, round } = options
  const format = new Intl.NumberFormat(locale, currency ? { style: "currency", currency, trailingZeroDisplay: "stripIfInteger" } : { maximumFractionDigits: 2 })
  const step = 10 ** -(format.resolvedOptions().maximumFractionDigits ?? 2)
  if (amount > 0 && amount < step) return { text: format.format(step), tiny: true }
  const steps = clean(amount / step)
  const rounded = round === "down" ? Math.floor(steps) * step : round === "up" ? Math.ceil(steps) * step : amount
  return { text: format.format(clean(rounded)), tiny: false }
}
