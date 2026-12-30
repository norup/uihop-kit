import assert from "node:assert/strict"
import { test } from "node:test"

import { rankCommand, searchCommands, withoutRepeats, type Command } from "./command-menu/command-search.ts"

const make = (label: string, more: Partial<Command> = {}): Command => ({ id: label, label, ...more })
const labels = (groups: { commands: readonly Command[] }[]) => groups.map((group) => group.commands.map((command) => command.label))

test("every typed word must match the start of some word", () => {
  assert.equal(rankCommand(make("Move a boat"), "mo bo"), 1)
  assert.equal(rankCommand(make("Move a boat"), "boat move"), 1)
  assert.equal(rankCommand(make("Move a boat"), "move crane"), null)
})

test("accents, capitals and punctuation do not matter", () => {
  assert.equal(rankCommand(make("Agnès"), "AGNES"), 0)
  assert.equal(rankCommand(make("B-12"), "b 12"), 0)
  assert.equal(rankCommand(make("Марина"), "мар"), 0)
})

test("keywords and details are found, after names", () => {
  const add = make("Add a boat", { keywords: ["new"] })
  const news = make("Newport")
  assert.deepEqual(labels(searchCommands([{ commands: [add, news] }], "new")), [["Newport", "Add a boat"]])
  assert.equal(rankCommand(make("Kestrel", { detail: "Berth B12" }), "b12"), 2)
})

test("the middle of a word matches, but not with one Latin letter", () => {
  assert.equal(rankCommand(make("Skagen"), "age"), 3)
  assert.equal(rankCommand(make("Skagen"), "a"), null)
  assert.equal(rankCommand(make("東京港"), "港"), 3)
})

test("the group with the best match comes first, and nothing typed keeps the order", () => {
  const groups = [{ label: "Go to", commands: [make("Work orders")] }, { label: "Boats", commands: [make("Order of the Bath")] }]
  assert.deepEqual(searchCommands(groups, "order").map((group) => group.label), ["Boats", "Go to"])
  assert.deepEqual(searchCommands(groups, "  ").map((group) => group.label), ["Go to", "Boats"])
})

test("long groups are cut, and the full number stays", () => {
  const [group] = searchCommands([{ commands: Array.from({ length: 900 }, (_, i) => make(`Boat ${i}`)) }], "boat", 50)
  assert.equal(group.commands.length, 50)
  assert.equal(group.total, 900)
})

test("a command that is shown twice is shown once", () => {
  const move = make("Move a boat")
  const groups = searchCommands([{ label: "Recent", commands: [move] }, { label: "Boats", commands: [move] }], "")
  assert.deepEqual(withoutRepeats(groups).map((group) => group.label), ["Recent"])
})
