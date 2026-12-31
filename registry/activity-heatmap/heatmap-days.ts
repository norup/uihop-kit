const day = 86_400_000

export type ActivityDay = {
  /** A calendar day, "2026-12-31". */
  date: string
  /** A count, 0 or more. `null` means it is not known, which is not zero. */
  value: number | null
}
export type HeatmapDay = ActivityDay & { time: number; week: number; weekday: number }

/** Every calendar day from the first to the last. A day that was not sent has no data. */
export function fillDays(days: readonly ActivityDay[], firstDay: number): HeatmapDay[] {
  if (!days.length) return []
  const known = new Map(days.map(({ date, value }) => [Date.parse(date), value]))
  const times = [...known.keys()].sort((a, b) => a - b)
  const first = times[0]!
  // 1 January 1970 was a Thursday, day 4.
  const lead = (((first / day + 4 - firstDay) % 7) + 7) % 7
  return Array.from({ length: (times.at(-1)! - first) / day + 1 }, (_, i) => {
    const time = first + i * day
    return { date: new Date(time).toISOString().slice(0, 10), value: known.get(time) ?? null, time, week: Math.floor((lead + i) / 7), weekday: (lead + i) % 7 }
  })
}

/** The first day of each month that gets a name. A short first month steps aside for the next one. */
export function monthStarts(days: readonly HeatmapDay[]): HeatmapDay[] {
  const starts = days.filter((one, i) => !i || one.date.endsWith("-01"))
  return starts.filter((one, i) => i > 0 || !starts[1] || starts[1].week - one.week > 2)
}
