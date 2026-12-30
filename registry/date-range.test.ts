import assert from "node:assert/strict"
import { test } from "node:test"

import { checkRange, countDays, pickDay } from "./date-range/range-rules.ts"

test("both ends count, also over a clock change and a leap day", () => {
  assert.equal(countDays("2027-01-03", "2027-01-03"), 1)
  assert.equal(countDays("2027-03-27", "2027-03-29"), 3)
  assert.equal(countDays("2028-02-28", "2028-03-01"), 3)
})

test("the end pressed before the start changes places with it", () => {
  assert.deepEqual(pickDay({ start: "2027-01-10", end: null }, "2027-01-04", "end"), { start: "2027-01-04", end: "2027-01-10" })
  assert.deepEqual(pickDay({ start: null, end: null }, "2027-01-04", "end"), { start: "2027-01-04", end: null })
})

test("a new start keeps an end that still fits", () => {
  assert.deepEqual(pickDay({ start: "2027-01-10", end: "2027-01-20" }, "2027-01-15", "start"), { start: "2027-01-15", end: "2027-01-20" })
  assert.deepEqual(pickDay({ start: "2027-01-10", end: "2027-01-20" }, "2027-01-25", "start"), { start: "2027-01-25", end: null })
})

test("a typed range in the wrong order, or too long, comes with its repair", () => {
  assert.deepEqual(checkRange({ start: "2027-01-10", end: "2027-01-04" }, {}), { kind: "order", fix: { start: "2027-01-04", end: "2027-01-10" } })
  assert.deepEqual(checkRange({ start: "2027-01-01", end: "2027-01-31" }, { maxDays: 7 }), { kind: "long", days: 31, fix: { start: "2027-01-01", end: "2027-01-07" } })
  assert.equal(checkRange({ start: "2027-01-01", end: "2027-01-07" }, { maxDays: 7 }), null)
})

test("an empty end is only fine when it is allowed", () => {
  assert.deepEqual(checkRange({ start: "2027-01-10", end: null }, {}), { kind: "end" })
  assert.equal(checkRange({ start: "2027-01-10", end: null }, { openEnd: true }), null)
  assert.deepEqual(checkRange({ start: null, end: "2027-01-10" }, { openEnd: true }), { kind: "start" })
  assert.equal(checkRange({ start: null, end: null }, {}), null)
})

test("a range may not go over a day that is taken", () => {
  const unavailable = (day: string) => day === "2027-01-05" && "Booked"
  assert.deepEqual(checkRange({ start: "2027-01-04", end: "2027-01-06" }, { unavailable }), { kind: "taken", day: "2027-01-05", reason: "Booked" })
  assert.equal(checkRange({ start: "2027-01-06", end: "2027-01-09" }, { unavailable }), null)
})
