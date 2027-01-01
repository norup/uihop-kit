import assert from "node:assert/strict"
import { test } from "node:test"

import { layoutSankey } from "./sankey-chart/sankey-layout.ts"
import { layoutTreemap } from "./treemap/treemap-layout.ts"

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`)

test("treemap: areas match the values, and no box leaves the frame or covers another", () => {
  for (const values of [[1], [5, 5], [41, 23, 12, 9, 7, 4, 3, 2, 1, 0.4], [1000, 1, 1, 1]]) {
    const boxes = layoutTreemap(values, 300, 200), total = values.reduce((a, b) => a + b, 0)
    assert.equal(boxes.length, values.length)
    boxes.forEach((a, i) => {
      near(a.width * a.height, (values[i]! / total) * 60000)
      assert.ok(a.left > -1e-6 && a.top > -1e-6 && a.left + a.width < 300 + 1e-6 && a.top + a.height < 200 + 1e-6)
      for (const b of boxes.slice(i + 1)) assert.ok(a.left + a.width <= b.left + 1e-6 || b.left + b.width <= a.left + 1e-6 || a.top + a.height <= b.top + 1e-6 || b.top + b.height <= a.top + 1e-6)
    })
  }
  assert.deepEqual(layoutTreemap([], 300, 200), [])
})

test("sankey: ribbons fill both ends exactly, repeated links are added, zero is left out", () => {
  const { left, right, ribbons } = layoutSankey([{ from: "a", to: "x", value: 3 }, { from: "a", to: "x", value: 1 }, { from: "a", to: "y", value: 4 }, { from: "b", to: "y", value: 2 }, { from: "c", to: "y", value: 0 }])
  assert.deepEqual(left.map((n) => [n.name, n.value]), [["a", 8], ["b", 2]])
  assert.equal(ribbons.length, 3)
  for (const node of left) near(ribbons.filter((r) => r.from === node.name).reduce((s, r) => s + r.height, 0), node.height)
  for (const node of right) near(ribbons.filter((r) => r.to === node.name).reduce((s, r) => s + r.height, 0), node.height)
})

test("sankey: names never come closer than their room", () => {
  const { left } = layoutSankey([{ from: "big", to: "x", value: 1000 }, { from: "s1", to: "x", value: 1 }, { from: "s2", to: "x", value: 1 }])
  left.slice(1).forEach((node, i) => assert.ok(node.middle - left[i]!.middle >= 3.25 - 1e-6))
})
