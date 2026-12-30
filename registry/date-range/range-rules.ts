/** Calendar days, such as "2027-01-03". `end` is null while there is none. */
export type DateRangeValue = { start: string; end: string | null }
export type RangeDraft = { start: string | null; end: string | null }

const time = (day: string) => Date.parse(`${day}T00:00:00Z`)
const move = (day: string, count: number) => new Date(time(day) + count * 86_400_000).toISOString().slice(0, 10)

/** Both ends count: one day has the same start and end, and is 1. */
export const countDays = (start: string, end: string) => Math.round((time(end) - time(start)) / 86_400_000) + 1

export const inOrder = (a: string, b: string) => (a <= b ? { start: a, end: b } : { start: b, end: a })

export type RangeRules = {
  maxDays?: number
  /** The end may stay empty. */
  openEnd?: boolean
  unavailable?: (day: string) => string | false | null | undefined
}

export type RangeProblem =
  | { kind: "start" }
  | { kind: "end" }
  | { kind: "order"; fix: RangeDraft }
  | { kind: "long"; days: number; fix: RangeDraft }
  | { kind: "taken"; day: string; reason: string }

/** Finds the first thing that is wrong, with a repair when there is one obvious repair. */
export function checkRange({ start, end }: RangeDraft, { maxDays, openEnd, unavailable }: RangeRules): RangeProblem | null {
  if (!start) return end ? { kind: "start" } : null
  if (!end) return openEnd ? null : { kind: "end" }
  if (end < start) return { kind: "order", fix: { start: end, end: start } }
  const days = countDays(start, end)
  if (maxDays && days > maxDays) return { kind: "long", days, fix: { start, end: move(start, maxDays - 1) } }
  if (unavailable)
    // Longer than three years is not a booking, so do not look at every day of it.
    for (let i = 0; i < Math.min(days, 1100); i++) {
      const day = move(start, i), reason = unavailable(day)
      if (reason) return { kind: "taken", day, reason }
    }
  return null
}

/** What a press on a day does. The end may be pressed before the start: the two then change places. */
export function pickDay({ start, end }: RangeDraft, day: string, picking: "start" | "end"): RangeDraft {
  if (picking === "start") return { start: day, end: end && end >= day ? end : null }
  return start ? inOrder(start, day) : { start: day, end: null }
}
