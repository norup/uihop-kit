/** Times are on the clock of the place where things happen, without a time zone. */
export type CalendarEvent = {
  id: string
  title: string
  /** "2027-01-12T09:00", or "2027-01-12" for the whole day. */
  start: string
  /** Left out: one hour, or one day. For whole days it is the last day, not the day after. */
  end?: string
}

export type PlacedEvent = {
  event: CalendarEvent
  /** The first and the last day it touches. */
  first: string
  last: string
  /** Days without times. */
  whole: boolean
  /** Minutes after midnight on the first and on the last day. */
  from: number
  to: number
}

const DAY = 1440
const minutes = (text: string) => Number(text.slice(11, 13)) * 60 + Number(text.slice(14, 16))
const dayBefore = (day: string) => new Date(Date.parse(`${day}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10)

export function placeEvent(event: CalendarEvent): PlacedEvent {
  const { start, end } = event
  const first = start.slice(0, 10)
  let last = end && end.slice(0, 10) > first ? end.slice(0, 10) : first
  if (start.length === 10) return { event, first, last, whole: true, from: 0, to: DAY }
  const from = minutes(start)
  let to = end ? minutes(end) : Math.min(from + 60, DAY)
  // Until midnight belongs to the evening, not to the next day.
  if (last > first && to === 0) { last = dayBefore(last); to = DAY }
  if (last === first) to = Math.max(to, from)
  return { event, first, last, whole: false, from, to }
}

/** Earlier first. Of two that start together the longer comes first, so long bars stay on top. */
export function sortEvents(events: readonly CalendarEvent[]): PlacedEvent[] {
  return events.map(placeEvent).sort((a, b) =>
    a.first.localeCompare(b.first) || Number(b.whole) - Number(a.whole) || (a.whole ? b.last.localeCompare(a.last) : a.from - b.from || b.to - a.to) || a.event.title.localeCompare(b.event.title))
}

/** Gives each span the first free lane. `of` is how many lanes its group of overlapping spans needs. Spans must be sorted by `from`. */
export function findLanes(spans: readonly { from: number; to: number }[]): { lane: number; of: number }[] {
  const result: { lane: number; of: number }[] = []
  let ends: number[] = []
  let group: { lane: number; of: number }[] = []
  for (const { from, to } of spans) {
    if (ends.every((end) => end <= from)) { ends = []; group = [] }
    const free = ends.findIndex((end) => end <= from)
    const place = { lane: free < 0 ? ends.length : free, of: 0 }
    ends[place.lane] = to
    group.push(place)
    for (const one of group) one.of = ends.length
    result.push(place)
  }
  return result
}
