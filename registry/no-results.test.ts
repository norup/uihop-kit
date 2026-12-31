import assert from "node:assert/strict"
import { test } from "node:test"

import { closeWords } from "./no-results/close-words.ts"

const boats = ["Sleipner", "Kestrel", "Little Auk", "Solveig", "Petrel", "Ægir", "Марина"]
const names = (text: string) => closeWords(text, boats).map((word) => word.name)
const marked = (text: string) => closeWords(text, boats).map((word) => word.name.slice(word.from, word.to))

test("one or two mistakes are forgiven, and the corrected letters are marked", () => {
  assert.deepEqual(names("sleipnir"), ["Sleipner"])
  assert.deepEqual(marked("sleipnir"), ["e"])
  assert.deepEqual(names("Kestral"), ["Kestrel"])
  assert.deepEqual(names("Ketsrel"), ["Kestrel"])
  assert.deepEqual(names("марена"), ["Марина"])
})

test("one word of a longer name is enough", () => {
  assert.deepEqual(names("litle"), ["Little Auk"])
  assert.deepEqual(names("Litle Auk"), ["Little Auk"])
  assert.equal(marked("litle").length, 1)
  assert.equal(marked("litle")[0]!.length, 1)
})

test("only the closest names are offered, three at most", () => {
  assert.deepEqual(closeWords("anna", ["Anno", "Hanna", "Annb", "Annc"]).length, 3)
  assert.deepEqual(closeWords("petrol", ["Pedral", "Petrel"]).map((word) => word.name), ["Petrel"])
})

test("nothing is offered for a different word, a very short text or an exact match", () => {
  assert.deepEqual(names("Mermaid"), [])
  assert.deepEqual(names("so"), [])
  assert.deepEqual(names(""), [])
  assert.deepEqual(names("kestrel"), [])
})
