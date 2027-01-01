"use client"

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react"
import { flushSync } from "react-dom"
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const english = {
  handle: (name: string, at: number, of: number) => `Move ${name}, position ${at} of ${of}`,
  up: "Move up",
  down: "Move down",
  lifted: (name: string, at: number, of: number) => `${name} picked up, position ${at} of ${of}. Move it with the arrow keys or the two buttons. Press again to put it down, Escape to cancel.`,
  at: (at: number, of: number) => `Position ${at} of ${of}`,
  dropped: (name: string, at: number, of: number) => `${name} put down, position ${at} of ${of}`,
  canceled: (name: string, at: number, of: number) => `Canceled. ${name} is still at position ${at} of ${of}`,
  failed: "The new order was not saved, so the list is back as it was.",
  retry: "Try again",
}

export type SortableItem = { id: string; /** Read aloud, and shown when there are no `children`. */ label: string }

export type SortableListProps<T extends SortableItem> = {
  /** Names the list for screen readers. */
  label: string
  items: readonly T[]
  /** Save the order and update `items`. When it throws, the list shows `items` as they are and offers another try. */
  onReorder: (items: T[]) => Promise<unknown> | void
  /** What a row shows. The default is the label. */
  children?: (item: T) => ReactNode
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

/** One row off the list. `to` is the place it would get now; `heights` were measured when it was picked up. */
type Held = { id: string; to: number; heights: number[]; ids: string; pointer: boolean }

const inOrder = <T extends SortableItem>(items: readonly T[], ids: string[]) => [...items].sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
const sum = (list: number[]) => list.reduce((all, one) => all + one, 0)
const edge = "shadow-[0_5px_0_color-mix(in_oklab,var(--input)_55%,var(--background))]"

/** Rows that people put in order by dragging, tapping or with the keyboard. The numbers stay, the rows move. */
export function SortableList<T extends SortableItem>({ label, items, onReorder, children, messages, className }: SortableListProps<T>) {
  const t = { ...english, ...messages }
  const list = useRef<HTMLOListElement>(null)
  const drag = useRef<{ id: string; y: number; now: number; top: number; moved: boolean } | null>(null)
  const dragged = useRef(false)
  const queue = useRef<{ ids: string[]; busy: boolean }>({ ids: [], busy: false })
  const latest = useRef({ items, onReorder })
  useEffect(() => { latest.current = { items, onReorder } })

  // The order that is being saved. Without one, `items` decide.
  const [wanted, setWanted] = useState<string[] | null>(null)
  const [failed, setFailed] = useState<string[] | null>(null)
  const [held, setHeld] = useState<Held | null>(null)
  const [said, setSaid] = useState("")

  const order = wanted ? inOrder(items, wanted) : [...items]
  const ids = order.map((item) => item.id)
  // The list changed under the person's hand, so the measured places are no longer true.
  if (held && held.ids !== ids.join("\n")) setHeld(null)
  const from = held ? ids.indexOf(held.id) : -1

  /** Applies a change and lets every row slide from where it was seen last. */
  function settle(change: () => void) {
    const rows = [...(list.current?.children ?? [])] as HTMLElement[]
    const before = rows.map((row) => row.getBoundingClientRect().top)
    flushSync(change)
    for (const row of rows) row.style.translate = ""
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    rows.forEach((row, i) => {
      const by = before[i]! - row.getBoundingClientRect().top
      if (Math.abs(by) > 0.5) row.animate([{ translate: `0 ${by}px` }, { translate: "0 0" }], { duration: 160, easing: "ease-out" })
    })
  }

  function lift(id: string, pointer: boolean) {
    const at = ids.indexOf(id)
    const rows = [...list.current!.children] as HTMLElement[]
    setHeld({ id, to: at, heights: rows.map((row) => row.offsetHeight), ids: ids.join("\n"), pointer })
    if (!pointer) setSaid(t.lifted(order[at]!.label, at + 1, ids.length))
  }

  function putDown(keep: boolean) {
    if (!held || from < 0) return
    const to = keep ? held.to : from
    const next = ids.filter((id) => id !== held.id)
    next.splice(to, 0, held.id)
    const focus = document.activeElement
    settle(() => {
      setHeld(null)
      setSaid((keep ? t.dropped : t.canceled)(order[from]!.label, to + 1, ids.length))
      if (to !== from) setWanted(next)
    })
    // Moving a row in the page drops the focus inside it.
    if (focus instanceof HTMLElement && focus.isConnected && list.current?.contains(focus)) focus.focus({ preventScroll: true })
    if (to !== from) void save(next)
  }

  /** One request at a time. Moves made meanwhile are sent together afterwards. */
  async function save(next: string[]) {
    queue.current.ids = next
    setFailed(null)
    if (queue.current.busy) return
    queue.current.busy = true
    let sent: string[]
    let ok: boolean
    do {
      sent = queue.current.ids
      try {
        await latest.current.onReorder(inOrder(latest.current.items, sent))
        ok = true
      } catch {
        ok = false
      }
    } while (sent !== queue.current.ids)
    queue.current.busy = false
    if (ok) setWanted(null)
    else settle(() => { setWanted(null); setFailed(sent) })
  }

  function moveTo(place: number) {
    if (!held) return
    const to = Math.min(ids.length - 1, Math.max(0, place))
    setHeld({ ...held, to })
    setSaid(t.at(to + 1, ids.length))
  }
  // With the keyboard the row can leave the screen.
  useEffect(() => {
    if (held && !held.pointer) list.current?.children[from]?.scrollIntoView({ block: "nearest" })
  }, [held, from])

  /** Runs on every frame of a drag, so the row also follows while the page scrolls. */
  function follow(heights: number[], at: number) {
    const d = drag.current
    const box = list.current
    if (!d?.moved || !box) return
    let scroller = box.parentElement
    while (scroller && !(/auto|scroll/.test(getComputedStyle(scroller).overflowY) && scroller.scrollHeight > scroller.clientHeight)) scroller = scroller.parentElement
    const view = scroller?.getBoundingClientRect()
    const top = Math.max(0, view?.top ?? 0), bottom = Math.min(innerHeight, view?.bottom ?? innerHeight)
    const area = box.getBoundingClientRect()
    const speed = d.now < top + 56 && area.top < top ? d.now - top - 56 : d.now > bottom - 56 && area.bottom > bottom ? d.now - bottom + 56 : 0
    if (speed) (scroller ?? document.scrollingElement)?.scrollBy({ top: speed / 5, behavior: "instant" })

    const start = sum(heights.slice(0, at))
    const by = Math.max(-start, Math.min(sum(heights) - start - heights[at]!, d.now - box.getBoundingClientRect().top - (d.y - d.top)))
    ;(box.children[at] as HTMLElement).style.translate = `0 ${by}px`
    // A row makes room when the dragged one covers half of it.
    let to = at
    heights.forEach((height, i) => {
      const middle = sum(heights.slice(0, i)) + height / 2
      if (i > at && start + by + heights[at]! > middle) to++
      if (i < at && start + by < middle) to--
    })
    setHeld((now) => (now?.pointer && now.to !== to ? { ...now, to } : now))
    requestAnimationFrame(() => follow(heights, at))
  }

  function move(event: PointerEvent) {
    const d = drag.current
    if (!d) return
    d.now = event.clientY
    if (d.moved || Math.abs(d.now - d.y) < 4) return
    d.moved = dragged.current = true
    lift(d.id, true)
    follow(([...list.current!.children] as HTMLElement[]).map((row) => row.offsetHeight), ids.indexOf(d.id))
  }
  function release(keep: boolean) {
    const moved = drag.current?.moved
    drag.current = null
    if (moved) putDown(keep)
    // The browser sends a click after some drags and not after others. The next real press must count.
    setTimeout(() => { dragged.current = false })
  }

  function keys(event: KeyboardEvent) {
    if (!held) return
    const place = { ArrowUp: held.to - 1, ArrowDown: held.to + 1, Home: 0, End: ids.length - 1 }[event.key]
    if (event.key !== "Escape" && place === undefined) return
    event.preventDefault()
    event.stopPropagation()
    if (event.key === "Escape") { drag.current = null; putDown(false) }
    else if (!held.pointer) moveTo(place!)
  }

  return (
    <div className={cn("w-full min-w-0 text-foreground", className)}>
      <ol ref={list} role="list" aria-label={label} className="border-b border-border">
        {order.map((item, i) => {
          const mine = i === from
          const step = !held || mine ? 0 : i > from && i <= held.to ? -1 : i < from && i >= held.to ? 1 : 0
          const place = mine ? held!.to : i + step
          const offset = !held || (mine && held.pointer) ? 0 : !mine ? step * held.heights[from]! : held.to > from ? sum(held.heights.slice(from + 1, held.to + 1)) : -sum(held.heights.slice(held.to, from))
          const arrow = (by: 1 | -1) => (
            <Button variant="ghost" size="icon" aria-label={by < 0 ? t.up : t.down} aria-disabled={place + by < 0 || place + by >= ids.length} className="w-[40px] aria-disabled:opacity-40"
              // The focus stays on the handle, so the row is not put down by this press.
              onMouseDown={(event) => event.preventDefault()} onClick={() => moveTo(place + by)}>
              {by < 0 ? <ArrowUp aria-hidden /> : <ArrowDown aria-hidden />}
            </Button>
          )
          return (
            <li
              key={item.id}
              style={offset ? { translate: `0 ${offset}px` } : undefined}
              onKeyDown={mine ? keys : undefined}
              onBlur={(event) => { if (mine && !held?.pointer && !event.currentTarget.contains(event.relatedTarget)) putDown(true) }}
              className={cn(
                "relative flex min-h-14 scroll-my-4 items-center gap-3 border-t border-border bg-background",
                held && !mine && "transition-[translate] duration-150 ease-out motion-reduce:transition-none",
                mine && ["z-10 rounded-lg outline-1 outline-foreground/60", edge]
              )}
            >
              <span aria-hidden className={cn("w-7 shrink-0 text-end text-sm tabular-nums", mine ? "font-semibold" : "text-muted-foreground")}>{place + 1}</span>
              <div className="min-w-0 flex-1 py-3 text-sm leading-5 [overflow-wrap:anywhere]">{children ? children(item) : item.label}</div>
              {/* Below the row, so its text stays whole and it keeps the height that was measured. */}
              {mine && !held!.pointer && <div className="absolute end-2 top-full mt-1 flex rounded-lg border border-input bg-background shadow-lg">{arrow(-1)}{arrow(1)}</div>}
              {order.length > 1 && (
                <button
                  type="button"
                  aria-label={t.handle(item.label, place + 1, ids.length)}
                  aria-pressed={mine}
                  onMouseDown={(event) => event.preventDefault()}
                  onPointerDown={(event) => {
                    if (event.button !== 0 || drag.current) return
                    dragged.current = false
                    event.currentTarget.focus({ preventScroll: true })
                    event.currentTarget.setPointerCapture(event.pointerId)
                    // Picked up by a tap before: the next press only puts it down.
                    if (!mine) drag.current = { id: item.id, y: event.clientY, now: event.clientY, top: list.current!.getBoundingClientRect().top, moved: false }
                  }}
                  onPointerMove={move}
                  onPointerUp={() => release(true)}
                  onPointerCancel={() => release(false)}
                  onClick={() => {
                    if (dragged.current) return
                    if (mine) putDown(true)
                    else lift(item.id, false)
                  }}
                  className={cn("grid size-11 shrink-0 touch-none place-items-center rounded-lg text-muted-foreground outline-none focus-visible:outline-hidden select-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset", mine ? "cursor-grabbing text-foreground" : "cursor-grab")}
                >
                  <GripVertical aria-hidden className="size-5 stroke-[1.75]" />
                </button>
              )}
            </li>
          )
        })}
      </ol>
      <p role="status" className="sr-only">{said}</p>
      <div role="alert">
        {failed && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm leading-5">
            <p className="min-w-0 flex-[1_1_12rem] text-destructive">{t.failed}</p>
            <Button variant="secondary" size="sm" onClick={() => { list.current?.querySelector("button")?.focus({ preventScroll: true }); settle(() => setWanted(failed)); void save(failed) }}>{t.retry}</Button>
          </div>
        )}
      </div>
    </div>
  )
}
