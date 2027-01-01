export type Box = { left: number; top: number; width: number; height: number }

/** Places boxes whose areas match the values, as close to squares as possible. Values: above zero, largest first. */
export function layoutTreemap(values: readonly number[], width: number, height: number): Box[] {
  const total = values.reduce((sum, value) => sum + value, 0)
  const areas = values.map((value) => (value / total) * width * height)
  const boxes: Box[] = []
  let left = 0, top = 0, start = 0
  while (start < areas.length) {
    const wide = width - left >= height - top
    const side = wide ? height - top : width - left
    // The longest shape in a row of boxes. A row takes more boxes while this gets better.
    const worst = (end: number) => {
      const sum = areas.slice(start, end).reduce((a, b) => a + b, 0)
      return Math.max((side * side * areas[start]!) / sum ** 2, sum ** 2 / (side * side * areas[end - 1]!))
    }
    let end = start + 1
    while (end < areas.length && worst(end + 1) <= worst(end)) end++
    const depth = areas.slice(start, end).reduce((a, b) => a + b, 0) / side
    let along = 0
    for (const area of areas.slice(start, end)) {
      const length = area / depth
      boxes.push(wide ? { left, top: top + along, width: depth, height: length } : { left: left + along, top, width: length, height: depth })
      along += length
    }
    if (wide) left += depth
    else top += depth
    start = end
  }
  return boxes
}
