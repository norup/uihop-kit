"use client"

import { useEffect, useId, useRef, useState, type ReactNode } from "react"
import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const english = {
  title: "The agent can see",
  empty: "Only your message.",
  remove: (label: string) => `Remove ${label}`,
  removed: (label: string) => `${label} removed. The agent cannot see it.`,
  always: "Always included",
  more: (count: number) => `Show ${count} more`,
}

export type ContextItem = {
  id: string
  /** As the person knows it: "Kestrel, work list". */
  label: string
  /** Which part: "Pages 1 to 3", "Today, 09:40". */
  detail?: string
  /** The agent cannot read it. Say why: "Needs a password". */
  problem?: string
  /** Rules that always go with a message. They have no remove button. */
  always?: boolean
}

export type ContextListProps = {
  /** Everything that goes to the agent with the next message. Leave nothing out. */
  items: readonly ContextItem[]
  onRemove: (id: string) => void
  /** For example a button that adds a file. */
  children?: ReactNode
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

const first = 5

/** What the agent gets with the next message. Each entry can be taken away. */
export function ContextList({ items, onRemove, children, messages, className }: ContextListProps) {
  const t = { ...english, ...messages }
  const id = useId()
  const [open, setOpen] = useState(false)
  const [news, setNews] = useState("")
  const root = useRef<HTMLElement>(null)
  const next = useRef(-1)
  // One hidden entry is not worth a button.
  const shown = open || items.length <= first + 1 ? items : items.slice(0, first)

  // The pressed button is gone. Focus goes to the next one, or to the list when none is left.
  useEffect(() => {
    if (next.current < 0) return
    const left = root.current?.querySelectorAll<HTMLElement>("[data-remove]")
    const target = left?.[Math.min(next.current, left.length - 1)] ?? root.current
    target?.focus()
    next.current = -1
  }, [items])

  return (
    <section ref={root} tabIndex={-1} aria-labelledby={id} className={cn("w-full min-w-0 text-foreground outline-none", className)}>
      <h3 id={id} className="text-sm leading-5 font-semibold">{t.title}</h3>
      {items.length === 0 ? <p className="mt-1.5 text-[0.9375rem] leading-6 text-muted-foreground">{t.empty}</p> : (
        <ul className="mt-1.5 divide-y divide-border border-y border-border">
          {shown.map((item) => (
            <li key={item.id} className="flex min-h-11 items-center gap-3 py-1.5">
              <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 text-[0.9375rem] leading-6 [overflow-wrap:anywhere]">
                <bdi className={cn("font-medium", item.problem && "line-through decoration-destructive")}>{item.label}</bdi>
                {(item.problem || item.detail || item.always) && <span className={cn("text-sm", item.problem ? "text-destructive" : "text-muted-foreground")}>{item.problem ?? item.detail ?? t.always}</span>}
              </span>
              {!item.always && (
                <button
                  type="button"
                  data-remove
                  aria-label={t.remove(item.label)}
                  onClick={(event) => {
                    next.current = [...root.current!.querySelectorAll("[data-remove]")].indexOf(event.currentTarget)
                    setNews(t.removed(item.label))
                    onRemove(item.id)
                  }}
                  className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:size-11"
                >
                  <X aria-hidden className="size-4 stroke-[1.75]" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-2 flex flex-wrap gap-2 empty:hidden">
        {shown.length < items.length && <Button variant="ghost" size="sm" className="-ms-3 pointer-coarse:h-11" onClick={() => {
          // This button goes away. Focus moves to the first entry it brought.
          const before = root.current!.querySelectorAll("[data-remove]").length
          next.current = -1
          setOpen(true)
          requestAnimationFrame(() => (root.current?.querySelectorAll<HTMLElement>("[data-remove]")[before] ?? root.current)?.focus())
        }}>{t.more(items.length - shown.length)}</Button>}
        {children}
      </div>
      <p role="status" className="sr-only">{news}</p>
    </section>
  )
}
