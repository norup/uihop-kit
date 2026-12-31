export type Values = readonly (number | null | undefined)[]

/** Round numbers for the axis, a little wider than the data. Whole data gets whole numbers: nobody lifts 2.5 boats. */
export function axisTicks(values: Values, fromZero = true): number[] {
  const known = values.filter((value) => typeof value === "number" && Number.isFinite(value)) as number[]
  let low = known.length ? Math.min(...known) : 0
  let high = known.length ? Math.max(...known) : 0
  if (fromZero) { low = Math.min(low, 0); high = Math.max(high, 0) }
  if (low === high) {
    const room = Math.abs(low) * 0.1 || 1
    high += room
    if (!fromZero) low -= room
  }
  const rough = (high - low) / 4
  const power = 10 ** Math.floor(Math.log10(rough))
  let step = ([1, 2, 5].find((n) => n * power >= rough * 0.999999) ?? 10) * power
  if (known.every(Number.isInteger)) step = Math.max(step, 1)
  const first = Math.floor(low / step + 1e-9), last = Math.ceil(high / step - 1e-9)
  // 3 * 0.1 is 0.30000000000000004.
  return Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toPrecision(12)))
}

/** Where each date stands, from 0 to 1. Real time decides, so a month without rows keeps its room. */
export function placeDates(dates: readonly string[]): number[] {
  const times = dates.map((date) => Date.parse(date))
  const first = times[0] ?? 0, length = (times.at(-1) ?? 0) - first
  return times.map((time) => (length > 0 ? (time - first) / length : 0.5))
}

/** Runs of neighbouring points. A missing value ends a run, and so does a date that was left out. */
export function splitRuns(places: readonly number[], values: Values): number[][] {
  const steps = places.slice(1).map((place, i) => place - places[i]!).sort((a, b) => a - b)
  // Months differ by three days, so a gap must be clearly longer than the usual step.
  const usual = (steps[Math.floor(steps.length / 2)] ?? 1) * 1.5
  const runs: number[][] = []
  places.forEach((place, i) => {
    if (values[i] == null) return
    const run = runs.at(-1)
    if (run && run.at(-1) === i - 1 && place - places[i - 1]! <= usual) run.push(i)
    else runs.push([i])
  })
  return runs
}

/** The stretches of time in which no line has a value. */
export function missingSpans(places: readonly number[], lines: readonly Values[]): [number, number][] {
  const runs = splitRuns(places, places.map((_, i) => (lines.some((line) => line[i] != null) ? 1 : null)))
  if (!runs.length) return []
  const edges = [0, ...runs.flatMap((run) => [places[run[0]!]!, places[run.at(-1)!]!]), 1]
  return edges.flatMap((from, i): [number, number][] => (i % 2 === 0 && edges[i + 1]! > from ? [[from, edges[i + 1]!]] : [])).filter(() => places.length > 1)
}
