/** Text that is the same in both versions, or one change with its old and new words. */
export type DiffPart = { kind: "same"; text: string } | { kind: "change"; id: string; before: string; after: string }

export type DiffChoice = "before" | "after"
export type DiffChoices = Readonly<Record<string, DiffChoice>>

type Edit = { same: boolean; before: string; after: string }

// Chinese and Japanese have no spaces between words, so there each sign counts as a word.
const signs = "\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}"
const wordPattern = new RegExp(`\\s+|[${signs}]|[^\\s${signs}]+`, "gu")
const words = (text: string) => text.match(wordPattern) ?? []
// A sentence with the space after it. "08.30" and "example.com" do not end one.
const sentencePattern = /[\s\S]*?(?:[.!?]["'”’)\]]*(?=\s|$)|[。！？]["'”’)\]]*|\n|$)\s*/g
const sentences = (text: string) => (text.match(sentencePattern) ?? []).filter(Boolean)
const countWords = (text: string) => words(text).filter((word) => word.trim()).length

/** Two spaces instead of one are no change that a person must judge. A new line or paragraph is. */
function keyOf(token: string) {
  if (token.trim()) return token.replace(/\r\n/g, "\n")
  return ` ${Math.min(token.split("\n").length - 1, 2)}`
}

// Above this, comparing would make the page wait. The part is then one change.
const limit = 1_000_000

/**
 * Pairs two rows of tokens in order, so that the pairs weigh the most. A weight of 0 means that two tokens never belong together.
 * With `open`, tokens of `a` after the last useful pair are not a change.
 */
function align(a: string[], b: string[], weigh: (i: number, j: number) => number, open: boolean) {
  const width = b.length + 1
  const best = new Float64Array((a.length + 1) * width)
  const at = (i: number, j: number) => best[i * width + j] ?? 0
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const weight = weigh(i - 1, j - 1)
      best[i * width + j] = Math.max(at(i - 1, j), at(i, j - 1), weight > 0 ? at(i - 1, j - 1) + weight : 0)
    }
  let covered = a.length
  if (open) while (covered > 0 && at(covered - 1, b.length) === at(covered, b.length)) covered--

  const steps: [number | null, number | null][] = []
  for (let i = covered, j = b.length; i > 0 || j > 0; ) {
    const weight = i > 0 && j > 0 ? weigh(i - 1, j - 1) : 0
    if (weight > 0 && at(i, j) === at(i - 1, j - 1) + weight) steps.push([--i, --j])
    else if (j > 0 && (i === 0 || at(i, j - 1) >= at(i - 1, j))) steps.push([null, --j])
    else steps.push([--i, null])
  }
  steps.reverse()
  for (let i = covered; i < a.length; i++) steps.push([i, i - covered + b.length]) // stays as it is
  return { steps, covered }
}

const kept = (text: string): Edit => ({ same: true, before: text, after: text })

/** Inside one sentence. Words count much more than the spaces between them. */
function compareWords(before: string, after: string): Edit[] {
  if (before === after) return [kept(before)]
  const a = words(before)
  const b = words(after)
  if (a.length * b.length > limit) return [{ same: false, before, after }]
  const left = a.map(keyOf)
  const right = b.map(keyOf)
  return align(a, b, (i, j) => (left[i] !== right[j] ? 0 : left[i]?.startsWith(" ") ? 1 : 16), false).steps.map(([i, j]) => ({
    same: i !== null && j !== null,
    before: i === null ? "" : (a[i] ?? ""),
    after: j === null ? "" : (b[j] ?? ""),
  }))
}

/** Pairs each sentence with its new version first, so a moved or new sentence is not torn into single words. */
function compareSentences(before: string, after: string, open: boolean): Edit[] {
  const a = sentences(before)
  const b = sentences(after)
  let start = 0
  while (start < a.length && start < b.length && a[start] === b[start]) start++
  let end = 0
  if (!open) while (end < a.length - start && end < b.length - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++
  const old = a.slice(start, a.length - end)
  const fresh = b.slice(start, b.length - end)
  const around = (middle: Edit[]) => [...a.slice(0, start).map(kept), ...middle, ...a.slice(a.length - end).map(kept)]
  if (old.length * fresh.length > limit) return around([{ same: false, before: old.join(""), after: fresh.join("") }])

  const bags = [old, fresh].map((list) => list.map((text) => words(text).filter((word) => word.trim()).sort()))
  const weigh = (i: number, j: number) => {
    const x = bags[0]?.[i] ?? []
    const y = bags[1]?.[j] ?? []
    let shared = 0
    for (let m = 0, n = 0; m < x.length && n < y.length; ) {
      if (x[m] === y[n]) { shared++; m++; n++ }
      else if ((x[m] ?? "") < (y[n] ?? "")) m++
      else n++
    }
    return (2 * shared) / (x.length + y.length || 1) >= 0.4 ? shared + (old[i] === fresh[j] ? 1 : 0) : 0
  }
  const { steps, covered } = align(old, fresh, weigh, open)
  return around(steps.flatMap(([i, j]): Edit[] => {
    if (i !== null && i >= covered) return [kept(old[i] ?? "")]
    const was = i === null ? "" : (old[i] ?? "")
    const now = j === null ? "" : (fresh[j] ?? "")
    // The last sentence of an unfinished text has no space after it, but the old text goes on.
    const cut = open && j === fresh.length - 1 && !/\s$/.test(now)
    if (i !== null && j !== null) return cut ? [...compareWords(was.trimEnd(), now), kept(was.slice(was.trimEnd().length))] : compareWords(was, now)
    return [{ same: false, before: was, after: cut && covered < old.length ? `${now} ` : now }]
  }))
}

/** Joins neighbours, so there is one entry for each run of shared or changed text. */
function join(edits: Edit[]) {
  const out: Edit[] = []
  for (const edit of edits) {
    if (!edit.before && !edit.after) continue
    const last = out.at(-1)
    if (last?.same === edit.same) { last.before += edit.before; last.after += edit.after }
    else out.push({ ...edit })
  }
  return out
}

const sentenceEnd = /[.!?。！？]["'”’)\]]*\s*$/

/** "Tuesday at 08:00" is one decision, not two with a lonely "at" between them. */
function group(edits: Edit[]) {
  const out: Edit[] = []
  edits.forEach((edit, index) => {
    const last = out.at(-1)
    const next = edits[index + 1]
    if (edit.same && last && !last.same && next && !next.same) {
      const gap = countWords(edit.before)
      const around = Math.min(Math.max(countWords(last.before), countWords(last.after)), Math.max(countWords(next.before), countWords(next.after)))
      if (!edit.before.includes("\n") && ![edit, last].some((one) => sentenceEnd.test(one.before) || sentenceEnd.test(one.after)) && gap <= Math.min(3, around)) {
        last.before += edit.before
        last.after += edit.after
        return
      }
    }
    if (!edit.same && last && !last.same) { last.before += edit.before; last.after += edit.after; return }
    out.push({ ...edit })
  })
  return out
}

/** The whole sentences of a text that stopped in the middle. */
function finishedPart(text: string) {
  return text.match(/^[\s\S]*(?:[.!?。！？]["'”’)\]]*(?=\s|$)|[。！？]|\n)/)?.[0] ?? ""
}

/**
 * Compares two texts, first by sentences and then by words. `unfinished` is for an answer that was stopped: only its whole sentences count,
 * and old text that it did not reach stays instead of looking deleted.
 */
export function diffText(before: string, after: string, unfinished = false): DiffPart[] {
  // Spaces around the whole text are no change either.
  const core = before.trim()
  const next = (unfinished ? finishedPart(after) : after).trim()
  if (unfinished && !next) return before ? [{ kind: "same", text: before }] : []

  const start = core ? before.indexOf(core) : 0
  const edits = group(join([kept(before.slice(0, start)), ...compareSentences(core, next, unfinished), kept(core ? before.slice(start + core.length) : "")]))
  const seen = new Map<string, number>()
  return edits.flatMap((edit): DiffPart[] => {
    if (edit.same) return edit.before ? [{ kind: "same", text: edit.before }] : []
    // The id comes from the words, so a choice survives when another part of the proposal changes.
    const name = JSON.stringify([edit.before, edit.after])
    const count = (seen.get(name) ?? 0) + 1
    seen.set(name, count)
    return [{ kind: "change", id: `${name}${count}`, before: edit.before, after: edit.after }]
  })
}

/** The text as decided so far. A change without a choice keeps the old words. */
export function applyChoices(parts: readonly DiffPart[], choices: DiffChoices) {
  return parts.map((part) => (part.kind === "same" ? part.text : choices[part.id] === "after" ? part.after : part.before)).join("")
}

/** A replaced date, time or price. It looks like a small change and is often the most expensive one. */
export function replacesNumber({ before, after }: { before: string; after: string }) {
  const digits = (text: string) => (text.match(/\p{Nd}+(?:[.,:]\p{Nd}+)*/gu) ?? []).join(" ")
  return !!digits(before) && !!digits(after) && digits(before) !== digits(after)
}
