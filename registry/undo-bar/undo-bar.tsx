"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Check, X } from "lucide-react"

import { cn } from "@/lib/utils"

const english = {
  undo: "Undo",
  retry: "Try again",
  undone: "Undone",
  /** Under the text: older changes that can still be undone after this one. */
  earlier: (count: number) => `${count} more can be undone`,
  /** After an undo failed. The time stops, so there is no hurry. */
  failed: "This was not undone. You can try again.",
  /** The corner button. The changes stay as they are. */
  close: "Close and keep the change",
}

export type UndoEntry = {
  id: string
  /** What happened, such as "Kestrel moved to the archive". */
  label: ReactNode
}

export type UndoBarProps<T extends UndoEntry> = {
  /** What can still be undone, oldest first. Add an entry after each action. An empty list hides the bar. */
  entries: readonly T[]
  /** Reverses one entry and removes it from `entries`. Throw an Error with a readable message when it did not work. */
  onUndo: (entry: T) => Promise<unknown> | void
  /** The time is over, or the bar was closed. Empty `entries`. This is the moment for work that cannot be reversed. */
  onKeep: (entries: readonly T[]) => void
  /** How long the newest entry waits. Another entry gives all of them the full time again. */
  seconds?: number
  /** Ctrl+Z or Cmd+Z undoes too, except while typing in a field. */
  shortcut?: boolean
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

const edge = "color-mix(in oklab, var(--primary) 72%, black)"

/** Time to change your mind. The Undo key sinks as the time runs out, and waits while someone is near it. */
export function UndoBar<T extends UndoEntry>({ entries, onUndo, onKeep, seconds = 10, shortcut = false, messages, className }: UndoBarProps<T>) {
  const t = { ...english, ...messages }
  const [pending, setPending] = useState<T | null>(null)
  const [error, setError] = useState<{ id: string; text: string } | null>(null)
  const [undone, setUndone] = useState<T | null>(null)
  const [near, setNear] = useState({ pointer: false, focus: false })
  const [hidden, setHidden] = useState(false)
  const busy = useRef(false)
  const face = useRef<HTMLSpanElement>(null)
  const clock = useRef<Animation>(undefined)
  const before = useRef<HTMLElement | null>(null)

  // While an undo is on its way, the bar keeps talking about it, even if a new entry arrives.
  const newest = entries.at(-1)
  const entry = pending ?? newest
  const failed = !!entry && error?.id === entry.id
  const visible = entry ?? undone
  const paused = near.pointer || near.focus || hidden || !!pending || failed

  const latest = useRef({ entries, onKeep, undo: () => {} })
  useEffect(() => { latest.current = { entries, onKeep, undo } })

  // The movement of the key is the clock itself, so what people see and what happens cannot differ.
  useEffect(() => {
    if (!newest || !face.current) return
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    const sink = face.current.animate(
      [{ transform: "translateY(0)", boxShadow: `0 10px 0 ${edge}` }, { transform: "translateY(9px)", boxShadow: `0 1px 0 ${edge}` }],
      { duration: seconds * 1000, fill: "forwards", easing: still ? "steps(3, end)" : "linear" }
    )
    sink.onfinish = () => latest.current.onKeep(latest.current.entries)
    clock.current = sink
    return () => { sink.onfinish = null; sink.cancel(); clock.current = undefined }
  }, [newest?.id, seconds]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (paused) clock.current?.pause()
    else if (clock.current?.playState === "paused") clock.current.play()
  }, [paused, newest?.id])

  useEffect(() => {
    const look = () => setHidden(document.visibilityState === "hidden")
    look()
    document.addEventListener("visibilitychange", look)
    return () => document.removeEventListener("visibilitychange", look)
  }, [])

  useEffect(() => {
    if (!shortcut) return
    const press = (event: KeyboardEvent) => {
      // `code` finds the same key when the keyboard is set to another alphabet.
      const z = event.key.toLowerCase() === "z" || (event.key > "\u024f" && event.code === "KeyZ")
      if (!z || !(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey || event.defaultPrevented) return
      if ((event.target as Element).closest?.("input, textarea, select, [contenteditable]")) return
      if (latest.current.entries.length === 0) return
      event.preventDefault()
      latest.current.undo()
    }
    document.addEventListener("keydown", press)
    return () => document.removeEventListener("keydown", press)
  }, [shortcut])

  // "Undone" stays for a moment, then the bar goes.
  useEffect(() => {
    if (!undone || newest || near.focus) return
    const timer = setTimeout(() => setUndone(null), 1800)
    return () => clearTimeout(timer)
  }, [undone, newest, near.focus])
  if (undone && newest) setUndone(null)

  // The bar goes away with the focus inside. It returns to where the person was.
  const focused = near.focus
  useEffect(() => {
    if (visible || !focused) return
    setNear({ pointer: false, focus: false })
    if (before.current?.isConnected) before.current.focus()
  }, [visible, focused])
  if (!visible && near.pointer) setNear({ ...near, pointer: false })

  async function undo() {
    if (busy.current || !entry) return
    busy.current = true
    setPending(entry)
    setError(null)
    try {
      await onUndo(entry)
      setUndone(entry)
    } catch (reason) {
      setError({ id: entry.id, text: (reason instanceof Error && reason.message) || t.failed })
    } finally {
      busy.current = false
      setPending(null)
    }
  }

  const older = entries.filter((other) => other.id !== entry?.id).length
  const word = !entry ? t.undone : failed ? t.retry : t.undo
  const second = failed ? error.text : entry && older > 0 ? t.earlier(older) : ""

  return (
    <div>
      <p role="status" className="sr-only">{entry && !pending ? <>{entry.label}. {failed ? error.text : t.undo}</> : undone && !entry ? t.undone : ""}</p>
      {visible && (
        <div
          onPointerEnter={(event) => event.pointerType === "mouse" && setNear((now) => ({ ...now, pointer: true }))}
          onPointerLeave={() => setNear((now) => ({ ...now, pointer: false }))}
          onFocus={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) before.current = event.relatedTarget as HTMLElement | null
            setNear((now) => ({ ...now, focus: true }))
          }}
          onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setNear((now) => ({ ...now, focus: false })) }}
          onKeyDown={(event) => {
            // Escape gives the focus back. The time goes on and nothing is lost.
            if (event.key === "Escape") (before.current?.isConnected ? before.current : (document.activeElement as HTMLElement)).focus()
            if (event.key === "Escape" && !before.current?.isConnected) (document.activeElement as HTMLElement).blur()
          }}
          className={cn("flex w-full min-w-0 flex-wrap items-center gap-x-3 rounded-xl border border-border bg-popover py-2.5 ps-4 pe-2 text-sm leading-5 text-popover-foreground shadow-lg", className)}
        >
          <div className="min-w-0 flex-[1_1_6rem] py-1 [overflow-wrap:anywhere]">
            <p className={cn("font-medium", !entry && "text-muted-foreground line-through")}>{visible.label}</p>
            {second && <p className={failed ? "text-destructive" : "text-muted-foreground"}>{second}</p>}
          </div>
          <div className="ms-auto flex items-center gap-3">
            {/* The well keeps its size while the key inside it sinks. */}
            <button
              type="button"
              aria-busy={!!pending}
              aria-disabled={!!pending || !entry}
              onClick={undo}
              className="group/undo shrink-0 rounded-lg pb-2.5 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span className={cn("block transition-transform duration-100 motion-reduce:transition-none", entry && !pending && "group-active/undo:translate-y-0.5")}>
                <span
                  ref={face}
                  style={{ transform: entry ? undefined : "translateY(9px)", boxShadow: entry ? `0 10px 0 ${edge}` : `0 1px 0 ${edge}` }}
                  className="relative grid h-10 min-w-20 place-items-center rounded-lg bg-primary px-4 font-medium text-primary-foreground"
                >
                  <span className={cn("inline-flex items-center gap-1.5", pending && "opacity-0")}>{!entry && <Check aria-hidden className="size-4 stroke-2" />}{word}</span>
                  {pending && <span aria-hidden className="absolute size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-pulse" />}
                </span>
              </span>
            </button>
            <button
              type="button"
              aria-label={t.close}
              aria-disabled={!!pending}
              onClick={() => { if (busy.current) return; setUndone(null); setError(null); if (entries.length) onKeep(entries) }}
              className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:size-10"
            >
              <X aria-hidden className="size-4 stroke-[1.75]" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
