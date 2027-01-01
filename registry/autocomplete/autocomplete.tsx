"use client"

import { useEffect, useRef, useState } from "react"
import { Autocomplete as Base } from "@base-ui/react/autocomplete"

import { Input, type InputProps } from "@/components/ui/input"
import { findMatch } from "./text-match"

const english = {
  loading: "Looking for suggestions…",
  empty: "No suggestions. Your own text is fine.",
  failed: "Suggestions do not load now. Your own text is fine.",
  found: (count: number) => (count === 1 ? "1 suggestion" : `${count} suggestions`),
}

export type AutocompleteProps = Omit<InputProps, "value" | "defaultValue" | "onChange" | "type" | "role"> & {
  /** The text in the field. Any text is valid. */
  value: string
  onValueChange: (text: string) => void
  /** A list to look in, or a function that asks your server. Give `signal` to your request, so an old one stops. */
  suggestions: readonly string[] | ((text: string, signal: AbortSignal) => Promise<readonly string[]>)
  /** Replaces any text, for example to translate it. */
  messages?: Partial<typeof english>
}

/** A text field that suggests. It never changes, clears or refuses what a person typed. */
export function Autocomplete({ value, onValueChange, suggestions, messages, name, disabled, required, readOnly, ...props }: AutocompleteProps) {
  const t = { ...english, ...messages }
  const box = useRef<HTMLDivElement>(null)
  const request = useRef<AbortController>(null)
  const [open, setOpen] = useState(false)
  const [answer, setAnswer] = useState<{ rows: readonly string[]; state: "idle" | "loading" | "slow" | "failed" | "done" }>({ rows: [], state: "idle" })
  const remote = typeof suggestions === "function"

  useEffect(() => () => request.current?.abort(), [])

  function ask(text: string) {
    request.current?.abort()
    if (typeof suggestions !== "function") return
    if (!text.trim()) return setAnswer({ rows: [], state: "idle" })
    const mine = new AbortController()
    request.current = mine
    setAnswer(({ rows }) => ({ rows, state: "loading" }))
    // Only the newest question may answer, even if the server ignores the signal.
    const settle = (rows: readonly string[], state: "done" | "failed") => { if (!mine.signal.aborted) setAnswer({ rows, state }) }
    setTimeout(async () => {
      if (mine.signal.aborted) return
      // A quick answer comes without a word about waiting.
      const slow = setTimeout(() => { if (!mine.signal.aborted) setAnswer(({ rows }) => ({ rows, state: "slow" })) }, 400)
      try { settle(await suggestions(text.trim(), mine.signal), "done") } catch { settle([], "failed") }
      clearTimeout(slow)
    }, 150)
  }

  const typed = value.trim()
  const state = remote ? answer.state : "done"
  const waiting = state === "loading" || state === "slow"
  // While a new answer is on its way, old suggestions stay only if they still fit the text.
  const pool = remote ? answer.rows : suggestions
  const rows = [...new Set(remote && !waiting ? pool : pool.filter((row) => findMatch(row, typed)))].slice(0, 8)
  const note = rows.length ? null : state === "slow" ? t.loading : state === "failed" ? t.failed : state === "done" ? t.empty : null
  const shown = open && !!typed && (rows.length > 0 || !!note)

  return (
    <Base.Root<string>
      items={rows}
      mode="none"
      value={value}
      onValueChange={(text, details) => {
        // Escape closes the list. It must not empty the field.
        if (details.reason === "escape-key") return details.cancel()
        onValueChange(text)
        if (details.reason !== "item-press") return ask(text)
        request.current?.abort()
        setAnswer(({ rows }) => ({ rows, state: "done" }))
      }}
      open={shown}
      onOpenChange={(next, details) => {
        setOpen(next)
        if (next && details.reason === "list-navigation" && !waiting) ask(value)
      }}
      name={name}
      disabled={disabled}
      required={required}
      readOnly={readOnly}
    >
      <div ref={box} className="w-full min-w-0">
        <Base.Input render={<Input {...props} />} />
      </div>
      <Base.Portal>
        <Base.Positioner anchor={box} align="start" sideOffset={6} collisionPadding={8} className="z-50 w-(--anchor-width) max-w-(--available-width)">
          <Base.Popup aria-busy={waiting} className="max-h-[min(21rem,var(--available-height))] overflow-y-auto overscroll-contain rounded-xl border border-border bg-popover text-popover-foreground shadow-lg">
            {note && <p className="px-3 py-3 text-sm text-muted-foreground">{note}</p>}
            <Base.List className="p-1 empty:p-0">
              {(row: string) => (
                <Base.Item key={row} value={row} className="flex min-h-10 cursor-default items-center rounded-lg px-2 py-1.5 text-sm leading-5 outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText] forced-colors:data-highlighted:forced-color-adjust-none pointer-coarse:min-h-11">
                  <span className="min-w-0 [overflow-wrap:anywhere]"><Match text={row} typed={typed} /></span>
                </Base.Item>
              )}
            </Base.List>
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
      <span role="status" className="sr-only">{shown && (note ?? (waiting ? "" : t.found(rows.length)))}</span>
    </Base.Root>
  )
}

function Match({ text, typed }: { text: string; typed: string }) {
  const found = findMatch(text, typed)
  if (!found) return text
  return <>{found[0]}<mark className="bg-transparent font-semibold text-inherit underline decoration-primary decoration-2 underline-offset-4">{found[1]}</mark>{found[2]}</>
}
