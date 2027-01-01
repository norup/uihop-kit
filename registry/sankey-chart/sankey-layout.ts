export type Link = { from: string; to: string; value: number }
export type Node = { name: string; value: number; top: number; height: number; /** The middle of the room for its name. */ middle: number }
export type Ribbon = Link & { start: number; end: number; height: number }

/** Places both sides and the ribbons between them. All numbers are in rem. A small node still gets room for its name. */
export function layoutSankey(given: readonly Link[], size = 12, room = 3.25) {
  const links = given.filter((link) => link.value > 0)
  const total = links.reduce((sum, link) => sum + link.value, 0)
  const side = (key: "from" | "to") => {
    const sums = new Map<string, number>()
    for (const link of links) sums.set(link[key], (sums.get(link[key]) ?? 0) + link.value)
    let top = 0
    const nodes = [...sums].sort((a, b) => b[1] - a[1]).map(([name, value]): Node => {
      const height = (value / total) * size, slot = Math.max(height + 0.5, room)
      const node = { name, value, height, top: top + (slot - height) / 2, middle: top + slot / 2 }
      top += slot
      return node
    })
    return { nodes, height: top }
  }
  const left = side("from"), right = side("to")
  const height = Math.max(left.height, right.height)
  for (const one of [left, right]) for (const node of one.nodes) { node.top += (height - one.height) / 2; node.middle += (height - one.height) / 2 }

  // In the order of the other side, so ribbons cross as little as possible.
  const used = new Map<Node, number>()
  const take = (node: Node, length: number) => { const at = used.get(node) ?? 0; used.set(node, at + length); return node.top + at }
  const ribbons: Ribbon[] = []
  for (const from of left.nodes) for (const to of right.nodes) {
    const value = links.filter((link) => link.from === from.name && link.to === to.name).reduce((sum, link) => sum + link.value, 0)
    if (value) ribbons.push({ from: from.name, to: to.name, value, height: (value / total) * size, start: take(from, (value / total) * size), end: take(to, (value / total) * size) })
  }
  return { left: left.nodes, right: right.nodes, ribbons, height }
}
