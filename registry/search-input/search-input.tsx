"use client"

import { useEffect, useRef, type KeyboardEvent } from "react"
import { X } from "lucide-react"

import { Input, type InputProps } from "@/components/ui/input"

const english = { clear: "Clear search", searching: "Searching…" }

export type SearchInputProps = Omit<InputProps, "type" | "value" | "defaultValue" | "onChange" | "start" | "end"> & {
  value: string
  onValueChange: (value: string) => void
  /** A search is running. Keep the old results on screen until the new ones arrive. */
  searching?: boolean
  /** One character, such as "/", that moves focus here from anywhere on the page. */
  shortcut?: string
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
}

/** Text to search for. Escape or the cross empties it, and typing can go on at once. */
export function SearchInput({ value, onValueChange, searching = false, shortcut, messages, disabled, onKeyDown, ...props }: SearchInputProps) {
  const t = { ...english, ...messages }
  const root = useRef<HTMLDivElement>(null)
  const input = () => root.current?.querySelector("input")

  useEffect(() => {
    if (!shortcut) return
    function press(event: globalThis.KeyboardEvent) {
      const target = event.target as HTMLElement
      if (event.key !== shortcut || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
      // People who are typing want the character. An open dialog keeps the focus.
      if (target.isContentEditable || target.closest("input, textarea, select, [role=dialog], [role=alertdialog]")) return
      event.preventDefault()
      root.current?.querySelector("input")?.select()
    }
    document.addEventListener("keydown", press)
    return () => document.removeEventListener("keydown", press)
  }, [shortcut])

  function clear() {
    onValueChange("")
    input()?.focus()
  }

  return (
    <div ref={root} className="group/search w-full min-w-0">
      <Input
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
        aria-keyshortcuts={shortcut}
        {...props}
        className={`[&_input::-webkit-search-cancel-button]:hidden ${props.className ?? ""}`}
        type="search"
        disabled={disabled}
        value={value}
        onChange={(event) => onValueChange(event.currentTarget.value)}
        onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
          onKeyDown?.(event)
          if (event.defaultPrevented || event.key !== "Escape" || !value || event.nativeEvent.isComposing || event.keyCode === 229) return
          // The first Escape empties the field. Only the next one closes a dialog around it.
          event.preventDefault()
          event.stopPropagation()
          clear()
        }}
        start={
          // The lens opens and turns while a search runs. The delay hides it when the answer is quick.
          <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round">
            <path d="m16 16 5 5" />
            <g className={searching ? "origin-[11px_11px] animate-spin motion-reduce:animate-none" : undefined}>
              <circle cx="11" cy="11" r="7.5" pathLength="100" strokeDasharray={searching ? "62 38" : "100 0"} className={searching ? "transition-[stroke-dasharray] delay-300 duration-200" : undefined} />
            </g>
          </svg>
        }
        end={
          value && !disabled ? (
            <button
              type="button"
              aria-label={t.clear}
              onMouseDown={(event) => event.preventDefault()}
              onClick={clear}
              className="-me-2 grid size-9 place-items-center rounded-md outline-none focus-visible:outline-hidden hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X aria-hidden />
            </button>
          ) : shortcut && !disabled ? (
            <kbd aria-hidden className="grid h-5 min-w-5 place-items-center rounded-[5px] border border-border bg-background px-1 font-sans text-xs leading-none text-foreground shadow-[0_2px_0_var(--border)] group-focus-within/search:invisible pointer-coarse:hidden">{shortcut}</kbd>
          ) : null
        }
      />
      <span role="status" className="sr-only">{searching && t.searching}</span>
    </div>
  )
}
