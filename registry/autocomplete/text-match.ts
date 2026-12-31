const fold = (letter: string) => letter.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

/** Finds typed text inside a suggestion. "gote" finds "Göteborg". Returns the text before, the match and the text after. */
export function findMatch(text: string, typed: string): [string, string, string] | null {
  const letters = [...text.normalize("NFC")]
  const wanted = [...typed.trim().normalize("NFC")].map(fold)
  if (!wanted.length) return null
  const folded = letters.map(fold)
  const at = folded.findIndex((_, i) => wanted.every((letter, n) => folded[i + n] === letter))
  if (at < 0) return null
  const end = at + wanted.length
  return [letters.slice(0, at).join(""), letters.slice(at, end).join(""), letters.slice(end).join("")]
}
