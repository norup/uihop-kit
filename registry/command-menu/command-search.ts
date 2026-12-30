import type { ReactNode } from "react"

export type Command = {
  /** Different for every command and every search result. */
  id: string
  label: string
  /** A short fact that tells two results apart, such as "Berth B12". It can be searched too. */
  detail?: string
  /** A 16px icon. Decorative, so the label must make sense without it. */
  icon?: ReactNode
  /** Other words people may type, such as "new" for "Add a boat". */
  keywords?: readonly string[]
  /** Shown as small keys, such as ["G", "B"]. Your app must listen for them. */
  keys?: readonly string[]
  /** Turns the command off and says why. */
  disabledReason?: string
  /** Runs the command. If it returns a promise, the menu stays until it is done. Throw an `Error` with a readable message. */
  onSelect?: () => unknown
  /** Asks for a target first. Used instead of `onSelect`. */
  next?: CommandPage
}

export type CommandGroup = { label?: string; commands: readonly Command[] }

export type CommandPage = {
  placeholder?: string
  /** Known now. The menu filters these. */
  groups?: readonly CommandGroup[]
  /** Found somewhere else. Return only matches, best first. `signal` stops an old search. */
  onSearch?: (query: string, signal: AbortSignal) => Promise<readonly CommandGroup[]>
}

export type FoundGroup = CommandGroup & { total: number }

/** Small letters without accents, so "agnes" finds "Agnès". */
const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
const split = (text: string) => fold(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean)

/** 0 is the best match. `null` means that some typed word was not found. */
export function rankCommand({ label, detail = "", keywords = [] }: Command, query: string): number | null {
  const typed = split(query)
  const name = split(label)
  const all = [...name, ...split(detail), ...keywords.flatMap(split)]
  const starts = (words: string[]) => typed.every((part) => words.some((word) => word.startsWith(part)))
  if (name.join(" ").startsWith(typed.join(" "))) return 0
  if (starts(name)) return 1
  if (starts(all)) return 2
  // The middle of a word counts too, but one Latin letter would match nearly everything.
  const text = all.join(" ")
  return typed.every((part) => (part.length > 1 || part > "\u024f") && text.includes(part)) ? 3 : null
}

/** Keeps what matches, puts the best first and shows at most `limit` in each group. */
export function searchCommands(groups: readonly CommandGroup[], query: string, limit = 50): FoundGroup[] {
  const empty = split(query).length === 0
  return groups
    .map((group) => {
      const found = empty
        ? group.commands.map((command) => ({ command, rank: 0 }))
        : group.commands
            .flatMap((command) => {
              const rank = rankCommand(command, query)
              return rank === null ? [] : [{ command, rank }]
            })
            .sort((a, b) => a.rank - b.rank)
      return { best: found[0]?.rank ?? 0, group: { ...group, total: found.length, commands: found.slice(0, limit).map((item) => item.command) } }
    })
    .filter(({ group }) => group.total > 0)
    .sort((a, b) => a.best - b.best)
    .map(({ group }) => group)
}

/** Drops empty groups and commands that an earlier group already shows. */
export function withoutRepeats(groups: readonly FoundGroup[]): FoundGroup[] {
  const seen = new Set<string>()
  return groups.flatMap((group) => {
    const commands = group.commands.filter(({ id }) => !seen.has(id) && seen.add(id))
    return commands.length ? [{ ...group, commands, total: group.total - (group.commands.length - commands.length) }] : []
  })
}
