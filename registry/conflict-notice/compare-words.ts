export type Piece = { text: string; changed: boolean }

/** Splits `text` into words and marks the ones that are not in `other`, in the same order. */
export function compareWords(text: string, other: string): Piece[] {
  const a = text.match(/\s+|[^\s]+/g) ?? []
  const b = other.match(/\s+|[^\s]+/g) ?? []
  // Very long texts would make the page wait. They are shown without marks.
  if (a.length * b.length > 1_000_000) return text ? [{ text, changed: false }] : []

  // Length of the longest shared row of words from each position on.
  const width = b.length + 1
  const shared = new Uint32Array((a.length + 1) * width)
  const at = (i: number, j: number) => shared[i * width + j] ?? 0
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      shared[i * width + j] = a[i] === b[j] ? at(i + 1, j + 1) + 1 : Math.max(at(i + 1, j), at(i, j + 1))

  const changed: boolean[] = []
  for (let i = 0, j = 0; i < a.length; ) {
    if (j < b.length && a[i] === b[j]) { changed.push(false); i++; j++ }
    else if (j < b.length && at(i, j + 1) >= at(i + 1, j)) j++
    else { changed.push(true); i++ }
  }
  const pieces: Piece[] = []
  a.forEach((word, i) => {
    // A space is marked only between two marked words, so a changed phrase has one line under it.
    const marked = word.trim() ? !!changed[i] : !!changed[i - 1] && !!changed[i + 1]
    const last = pieces.at(-1)
    if (last?.changed === marked) last.text += word
    else pieces.push({ text: word, changed: marked })
  })
  return pieces
}

/** Their text, then the sentences of mine that it does not have yet. */
export function joinTexts(theirs: string, mine: string) {
  const sentences = (text: string) => text.split(/(?<=[.!?。！？])\s+|\n+/).map((s) => s.trim()).filter(Boolean)
  const there = new Set(sentences(theirs))
  const extra = sentences(mine).filter((s) => !there.has(s)).join(" ")
  return [theirs.trimEnd(), extra].filter(Boolean).join("\n\n")
}
