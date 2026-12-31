export type Part = { name: string; value: number }
export type Slice = Part & {
  /** Where it lies on the ring, from 0 to 1, clockwise from the top. */
  from: number
  to: number
  /** The small parts inside "Other". */
  inside?: Part[]
}

/** The largest first. With more than five parts, the small ones become one, and `main` always stays on its own. */
export function toSlices(parts: readonly Part[], main?: string): { total: number; slices: Slice[] } {
  const sorted = [...parts].sort((a, b) => b.value - a.value)
  let shown = sorted
  if (sorted.length > 5) {
    shown = sorted.slice(0, 4)
    const named = sorted.find((part) => part.name === main)
    if (named && !shown.includes(named)) shown = [...shown.slice(0, 3), named]
  }
  const inside = sorted.filter((part) => !shown.includes(part))
  const total = sorted.reduce((sum, part) => sum + part.value, 0)
  // A value below zero is not a part of anything, so then there is no ring to draw.
  const whole = total > 0 && sorted.every((part) => part.value >= 0) ? total : 0
  let at = 0
  const place = <T extends Part>(part: T) => {
    const from = at
    at += whole && part.value / whole
    return { ...part, from, to: at }
  }
  const slices: Slice[] = shown.map(place)
  if (inside.length) slices.push(place({ name: "", value: inside.reduce((sum, part) => sum + part.value, 0), inside }))
  return { total, slices }
}

/** The outline of a slice around (0, 0). `gap` is the free space between two slices, in the same unit as the radius. */
export function slicePath({ from, to }: { from: number; to: number }, inner: number, outer: number, gap: number) {
  if (to - from > 0.9999) {
    const circle = (r: number) => `M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 ${-r}Z`
    return circle(outer) + circle(inner)
  }
  const middle = (from + to) * Math.PI
  const half = (to - from) * Math.PI
  const spot = (r: number, side: 1 | -1) => {
    // Even the smallest slice stays visible.
    const angle = middle + side * Math.max(half - gap / 2 / r, 0.75 / outer)
    return `${(r * Math.sin(angle)).toFixed(3)} ${(-r * Math.cos(angle)).toFixed(3)}`
  }
  const large = half > Math.PI / 2 ? 1 : 0
  return `M${spot(outer, -1)}A${outer} ${outer} 0 ${large} 1 ${spot(outer, 1)}L${spot(inner, 1)}A${inner} ${inner} 0 ${large} 0 ${spot(inner, -1)}Z`
}
