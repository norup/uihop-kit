export type CloseWord = {
  name: string
  /** Where the name differs from the typed text, as positions in `name`. */
  from: number
  to: number
}

const plain = (text: string) => text.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")

/** How many typing mistakes lie between two words: a wrong, missing or extra letter, or two that changed places. */
function mistakes(a: string, b: string) {
  let before: number[] = []
  let last = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const now = [i]
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1]
      let best = Math.min(last[j]! + 1, now[j - 1]! + 1, last[j - 1]! + (same ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) best = Math.min(best, before[j - 2]! + 1)
      now.push(best)
    }
    before = last
    last = now
  }
  return last[b.length]!
}

/** The names closest to the text, one or two typing mistakes away. Compares the whole name and each word in it. */
export function closeWords(text: string, names: readonly string[], most = 3): CloseWord[] {
  const typed = plain(text)
  // In a short word one letter is already a big part, so fewer mistakes are allowed.
  const allowed = typed.length < 3 ? 0 : typed.length < 6 ? 1 : 2
  if (!allowed) return []
  const found: (CloseWord & { count: number })[] = []
  for (const name of new Set(names)) {
    const parts = [{ part: name, at: 0 }, ...[...name.matchAll(/\S+/g)].map((match) => ({ part: match[0], at: match.index }))]
    let best: (CloseWord & { count: number }) | undefined
    for (const { part, at } of parts) {
      const word = plain(part)
      if (Math.abs(word.length - typed.length) > allowed) continue
      const count = mistakes(typed, word)
      if (count === 0) return [] // The spelling is right. Something else hides it.
      if (count > allowed || (best && best.count <= count)) continue
      let start = 0
      while (start < word.length && word[start] === typed[start]) start++
      let end = 0
      while (end < word.length - start && end < typed.length - start && word[word.length - 1 - end] === typed[typed.length - 1 - end]) end++
      best = { name, from: at + start, to: at + part.length - end, count }
    }
    if (best) found.push(best)
  }
  const least = Math.min(...found.map((word) => word.count))
  return found.filter((word) => word.count === least).slice(0, most).map(({ name, from, to }) => ({ name, from, to }))
}
