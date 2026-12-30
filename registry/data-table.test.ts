import assert from "node:assert/strict"
import { test } from "node:test"

import { filterRows, isSelected, marksOf, nothing, setRows, shareWidth, sortRows, windowOf } from "./data-table/table-rules.ts"

test("missing values stay last in both directions", () => {
  const rows = [{ n: 3 }, { n: null }, { n: 0 }, { n: 12 }]
  assert.deepEqual(sortRows(rows, (r) => r.n, "ascending").map((r) => r.n), [0, 3, 12, null])
  assert.deepEqual(sortRows(rows, (r) => r.n, "descending").map((r) => r.n), [12, 3, 0, null])
})

test("text sorts as people expect, and equal rows keep their order", () => {
  assert.deepEqual(sortRows(["B12", "b2", "A4", "Ágnes"], (t) => t, "ascending"), ["A4", "Ágnes", "b2", "B12"])
  const rows = [{ id: 1, s: "x" }, { id: 2, s: "x" }]
  assert.deepEqual(sortRows(rows, (r) => r.s, "descending").map((r) => r.id), [1, 2])
})

test("every word must match, without accents or capitals", () => {
  const rows = ["Kestrel B12", "Agnès A04"]
  assert.deepEqual(filterRows(rows, (r) => r, "agnes a04"), ["Agnès A04"])
  assert.deepEqual(filterRows(rows, (r) => r, "agnes b12"), [])
  assert.equal(filterRows(rows, (r) => r, "  "), rows)
})

test("unticking a row after all matching rows were chosen keeps the rest", () => {
  const all = setRows({ all: true, except: [] }, ["7"], false)
  assert.deepEqual(all, { all: true, except: ["7"] })
  assert.equal(isSelected(all, "7"), false)
  assert.equal(isSelected(all, "a row on another page"), true)
  assert.deepEqual(setRows(all, ["7"], true), { all: true, except: [] })
})

test("ticking twice does not count a row twice", () => {
  assert.deepEqual(setRows(setRows(nothing, ["1", "2"], true), ["2", "3"], true), { all: false, keys: ["1", "2", "3"] })
})

test("only the rows near the view are drawn", () => {
  const { from, to } = windowOf(5000, 52 * 1000, 520, 52)
  assert.ok(from <= 992 && to >= 1010 && to - from < 40)
  assert.deepEqual(windowOf(3, 0, 520, 52), { from: 0, to: 3 })
  // The list became shorter while it was scrolled down.
  const short = windowOf(5, 52 * 1000, 520, 52)
  assert.ok(short.from <= short.to && short.to === 5)
})

test("neighbours become one mark", () => {
  assert.deepEqual(marksOf([3, 4, 5, 9]), [{ from: 3, to: 6 }, { from: 9, to: 10 }])
})

test("wide columns give way first, and nothing gets narrower than the floor", () => {
  assert.deepEqual(shareWidth([220, 168, 96], 600, 120), [220, 168, 96])
  assert.deepEqual(shareWidth([220, 168, 96], 454, 120), [190, 168, 96])
  assert.deepEqual(shareWidth([220, 168, 96], 396, 120), [150, 150, 96])
  assert.deepEqual(shareWidth([200, 200, 100], 440, 120), [170, 170, 100])
  assert.deepEqual(shareWidth([220, 168, 96], 100, 120), [120, 120, 96])
})
