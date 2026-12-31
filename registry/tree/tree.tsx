"use client"

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import { flushSync } from "react-dom"
import { ChevronRight, RotateCw } from "lucide-react"

import { cn } from "@/lib/utils"

const english = {
  loading: "Loading…",
  failed: "Did not load.",
  retry: "Try again",
  empty: "Nothing here",
  /** Announced to screen readers after a load. */
  loaded: (label: string, count: number) => `${label}: ${count} ${count === 1 ? "item" : "items"}`,
  loadFailed: (label: string) => `${label} did not load.`,
}

export type TreeItem = {
  id: string
  label: string
  /** A 16px icon. */
  icon?: ReactNode
  /** A short fact on the right, such as a date. */
  detail?: string
  items?: readonly TreeItem[]
  /** There are items inside, but they are not here yet. `load` gets them when the person opens it. */
  hasItems?: boolean
}

export type TreeProps = {
  /** Names the tree, such as "Documents". */
  label: string
  items: readonly TreeItem[]
  /** The `id` of the chosen item. */
  selected?: string
  /** Called for every item, also for one that opens. */
  onSelect?: (item: TreeItem) => void
  /** Gets what is inside an item with `hasItems`. Throw to show "Try again". */
  load?: (item: TreeItem) => Promise<readonly TreeItem[]>
  /** The `id`s that start open. Their items must already be here. */
  defaultOpen?: readonly string[]
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

type Row = { id: string; item: TreeItem; level: number; at: number; of: number; parent?: string; open?: boolean; note?: "loading" | "failed" | "empty" }

/** Items inside items. What is inside can load when it is opened, and one failed part does not stop the rest. */
export function Tree({ label, items, selected, onSelect, load, defaultOpen = [], messages, className }: TreeProps) {
  const t = { ...english, ...messages }
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(defaultOpen))
  const [inside, setInside] = useState<Readonly<Record<string, readonly TreeItem[] | "loading" | "failed">>>({})
  const [active, setActive] = useState<string>()
  const [news, setNews] = useState("")
  const busy = useRef(new Set<string>())
  const root = useRef<HTMLUListElement>(null)

  const within = (item: TreeItem) => item.items ?? inside[item.id]
  const holds = (item: TreeItem): boolean => {
    const children = within(item)
    return Array.isArray(children) && children.some((child: TreeItem) => child.id === selected || holds(child))
  }
  // The rows on screen, from top to bottom. The arrow keys walk through the same list.
  const rows: Row[] = []
  const add = (list: readonly TreeItem[], level: number, parent?: string) =>
    list.forEach((item, index) => {
      const children = within(item)
      const isOpen = item.items || item.hasItems ? open.has(item.id) && children !== undefined : undefined
      rows.push({ id: item.id, item, level, parent, at: index + 1, of: list.length, open: isOpen })
      if (!isOpen) return
      if (typeof children !== "string" && children!.length) add(children!, level + 1, item.id)
      // One row says what happened inside. It keeps its place and focus from "Loading" to "Try again".
      else rows.push({ id: `${item.id}/note`, item, level: level + 1, parent: item.id, at: 1, of: 1, note: typeof children === "string" ? children : "empty" })
    })
  add(items, 0)
  const stop = [active, selected].find((id) => rows.some((row) => row.id === id)) ?? rows[0]?.id

  const element = (id: string) => root.current?.querySelector<HTMLElement>(`[data-row="${CSS.escape(id)}"]`)
  const focus = (row?: Row) => { if (row) element(row.id)?.focus() }

  async function get(item: TreeItem) {
    if (!load || busy.current.has(item.id)) return
    busy.current.add(item.id)
    setNews("")
    setInside((now) => ({ ...now, [item.id]: "loading" }))
    let result: readonly TreeItem[] | "failed"
    try {
      result = await load(item)
    } catch {
      result = "failed"
    }
    busy.current.delete(item.id)
    const waiting = document.activeElement?.getAttribute("data-row") === `${item.id}/note` && root.current?.contains(document.activeElement)
    flushSync(() => {
      setInside((now) => ({ ...now, [item.id]: result }))
      setNews(result === "failed" ? t.loadFailed(item.label) : t.loaded(item.label, result.length))
    })
    if (waiting && result !== "failed" && result[0]) element(result[0].id)?.focus()
  }

  function turn({ item, open: isOpen }: Row) {
    if (!isOpen && (within(item) === undefined || within(item) === "failed")) void get(item)
    setOpen((now) => {
      const next = new Set(now)
      if (isOpen) next.delete(item.id)
      else next.add(item.id)
      return next
    })
  }

  function choose(row: Row) {
    if (row.note) return void (row.note === "failed" && get(row.item))
    if (row.open !== undefined) turn(row)
    onSelect?.(row.item)
  }

  function press(event: KeyboardEvent) {
    const index = rows.findIndex((row) => row.id === (event.target as HTMLElement).dataset.row)
    const row = rows[index]
    if (!row || event.ctrlKey || event.metaKey || event.altKey) return
    const forward = getComputedStyle(event.currentTarget).direction === "rtl" ? "ArrowLeft" : "ArrowRight"
    if (event.key === "ArrowDown") focus(rows[index + 1])
    else if (event.key === "ArrowUp") focus(rows[index - 1])
    else if (event.key === "Home") focus(rows[0])
    else if (event.key === "End") focus(rows.at(-1))
    else if (event.key === "Enter" || event.key === " ") choose(row)
    else if (event.key === forward) {
      if (row.open) focus(rows[index + 1])
      else if (row.open === false) turn(row)
    } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      if (row.open) turn(row)
      else focus(rows.find((one) => one.id === row.parent))
    } else if (event.key.length === 1) {
      const letter = event.key.toLocaleLowerCase()
      focus([...rows.slice(index + 1), ...rows.slice(0, index)].find((one) => !one.note && one.item.label.toLocaleLowerCase().startsWith(letter)))
    } else return
    event.preventDefault()
  }

  return (
    <div className={cn("@container w-full min-w-0 text-sm leading-5 text-foreground", className)}>
      <ul ref={root} role="tree" aria-label={label} onKeyDown={press} className="[--step:clamp(0.75rem,4cqi,1.25rem)]">
        {rows.map((row) => {
          const { id, item, level, note } = row
          const chosen = !note && id === selected
          return (
            <li
              key={id}
              role="treeitem"
              data-row={id}
              aria-level={level + 1}
              aria-posinset={row.at}
              aria-setsize={row.of}
              aria-expanded={row.open}
              aria-selected={note ? undefined : chosen}
              aria-disabled={note === "loading" || note === "empty" || undefined}
              tabIndex={id === stop ? 0 : -1}
              onFocus={() => setActive(id)}
              onClick={() => choose(row)}
              className={cn("group/row flex scroll-my-2 outline-none select-none", note === "loading" || note === "empty" ? "cursor-default" : "cursor-pointer", level > 0 && "transition-opacity duration-150 motion-reduce:transition-none starting:opacity-0")}
            >
              {/* A line per level. Where a part did not load, its line is broken. */}
              {Array.from({ length: level }, (_, index) => (
                <span
                  key={index}
                  aria-hidden
                  className={cn("ms-[calc(1rem-1px)] w-[calc(var(--step)-0.5rem+1px)] shrink-0 border-s border-border", note && note !== "empty" && index === level - 1 && "border-dashed border-muted-foreground", note === "failed" && index === level - 1 && "border-s-2 border-destructive")}
                />
              ))}
              <span
                className={cn(
                  "my-px flex min-h-[34px] min-w-0 flex-1 items-start gap-2 rounded-lg px-2 py-[7px] group-focus-visible/row:outline-2 group-focus-visible/row:-outline-offset-2 group-focus-visible/row:outline-ring pointer-coarse:py-3 [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]",
                  !note && "group-hover/row:bg-muted",
                  // A closed item that holds the chosen one is tinted, so the place is never lost.
                  row.open === false && holds(item) && "bg-primary/25 group-hover/row:bg-primary/35",
                  chosen && "bg-primary font-medium text-primary-foreground shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_72%,black),0_1px_0_color-mix(in_oklab,var(--primary)_72%,black)] group-hover/row:bg-primary"
                )}
              >
                {note === "failed" ? (
                  <>
                    <RotateCw aria-hidden />
                    <span>{t.failed} <span className="font-medium underline underline-offset-4">{t.retry}</span></span>
                  </>
                ) : note ? (
                  // A fast load never shows the word.
                  <span className={cn("ps-6 text-muted-foreground", note === "loading" && "transition-opacity delay-300 starting:opacity-0")}>{t[note]}</span>
                ) : (
                  <>
                    {row.open === undefined ? <span className="w-4 shrink-0" /> : <ChevronRight aria-hidden className={cn("transition-transform duration-150 motion-reduce:transition-none rtl:rotate-180", row.open && "rotate-90 rtl:rotate-90")} />}
                    {item.icon && <span aria-hidden className="flex">{item.icon}</span>}
                    <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3">
                      <span className="min-w-0 [overflow-wrap:anywhere]">{item.label}</span>
                      {item.detail && <span className={cn("text-[13px] font-normal tabular-nums", !chosen && "text-muted-foreground")}>{item.detail}</span>}
                    </span>
                  </>
                )}
              </span>
            </li>
          )
        })}
      </ul>
      <p role="status" className="sr-only">{news}</p>
    </div>
  )
}
