export type SortValue = string | number | boolean | null | undefined
export type Direction = "ascending" | "descending"

/** Rows without a value stay last in both directions, so they never hide the answer. Equal rows keep their order. */
export function sortRows<T>(rows: readonly T[], value: (row: T) => SortValue, direction: Direction, locale = "en"): T[] {
  const text = new Intl.Collator(locale, { numeric: true, sensitivity: "base" })
  const turn = direction === "ascending" ? 1 : -1
  const missing = (one: SortValue) => one === null || one === undefined || one === "" || Number.isNaN(one)
  return rows
    .map((row) => ({ row, value: value(row) }))
    .sort((a, b) => {
      if (missing(a.value) || missing(b.value)) return Number(missing(a.value)) - Number(missing(b.value))
      return turn * (typeof a.value === "string" || typeof b.value === "string" ? text.compare(String(a.value), String(b.value)) : Number(a.value) - Number(b.value))
    })
    .map((one) => one.row)
}

const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
/** Every typed word must be somewhere in the row. Accents and capitals do not matter. */
export function filterRows<T>(rows: readonly T[], text: (row: T) => string, query: string): readonly T[] {
  const words = plain(query).split(/\s+/).filter(Boolean)
  return words.length ? rows.filter((row) => { const all = plain(text(row)); return words.every((word) => all.includes(word)) }) : rows
}

/** Either the rows that were ticked, or everything that matches now apart from the rows that were unticked. */
export type DataSelection = { all: false; keys: readonly string[] } | { all: true; except: readonly string[] }
export const nothing: DataSelection = { all: false, keys: [] }

export const isSelected = (selection: DataSelection, key: string) => (selection.all ? !selection.except.includes(key) : selection.keys.includes(key))

/** Ticks or unticks some rows. */
export function setRows(selection: DataSelection, keys: readonly string[], on: boolean): DataSelection {
  const listed = new Set(selection.all ? selection.except : selection.keys)
  for (const key of keys) {
    if (on === selection.all) listed.delete(key)
    else listed.add(key)
  }
  return selection.all ? { all: true, except: [...listed] } : { all: false, keys: [...listed] }
}

/** The rows to draw. Extra rows above and below stay ready for a quick scroll. */
export function windowOf(count: number, scroll: number, view: number, row: number, extra = 8) {
  // Moving in steps of four rows draws less often.
  const from = Math.max(0, Math.min(count, Math.floor(scroll / row / 4) * 4 - extra))
  return { from, to: Math.min(count, from + Math.ceil(view / row) + extra * 2 + 4) }
}

/** Joins neighbours: 3, 4, 5, 9 becomes two marks. Two thousand ticked rows are then one mark, not two thousand. */
export function marksOf(indexes: readonly number[]): { from: number; to: number }[] {
  const marks: { from: number; to: number }[] = []
  for (const index of indexes) {
    const last = marks.at(-1)
    if (last && index <= last.to) last.to = index + 1
    else marks.push({ from: index, to: index + 1 })
  }
  return marks
}

/**
 * Fits columns into the space that is there. The widest give way first, and none gets narrower than `floor`.
 * If that is not enough, the table scrolls sideways.
 */
export function shareWidth(widths: readonly number[], space: number, floor: number): number[] {
  let over = widths.reduce((sum, width) => sum + width, 0) - space
  if (over <= 0) return [...widths]
  // Lowers one common height, like water, until the rest fits under it.
  const tall = [...widths].sort((a, b) => b - a)
  let level = tall[0] ?? 0
  for (let count = 1; count <= tall.length && over > 0 && level > floor; count++) {
    const next = Math.max(floor, tall[count] ?? 0)
    if (next >= level) continue
    const step = Math.min(level - next, over / count)
    level -= step
    over -= step * count
  }
  return widths.map((width) => Math.min(width, Math.max(level, floor)))
}
