"use client"

import { useId, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react"

import { cn } from "@/lib/utils"

export type ResizablePanelsProps = {
  /** The panel whose size is set, usually a list. */
  first: ReactNode
  second: ReactNode
  /** Names the handle for screen readers: "Width of the boat list". */
  label: string
  /** Remembers the size in this browser under this name. Use a different one for each place. */
  saveAs: string
  /** Size of the first panel in percent. */
  defaultSize?: number
  min?: number
  max?: number
  className?: string
}

const never = () => () => {}

/** Two panels with a handle between them. In a narrow place they stand under each other, without a handle. */
export function ResizablePanels({ first, second, label, saveAs, defaultSize = 40, min = 20, max = 80, className }: ResizablePanelsProps) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const [moved, setMoved] = useState<number | null>(null)
  const place = `panels:${saveAs}`
  const saved = useSyncExternalStore(never, () => { try { return localStorage.getItem(place) } catch { return null } }, () => null)
  const fit = (size: number) => Math.min(max, Math.max(min, size))
  const size = fit(moved ?? (Number(saved) || defaultSize))

  const store = (next: number) => { try { localStorage.setItem(place, String(Math.round(next * 10) / 10)) } catch { /* The size then lasts until the page closes. */ } }
  const mirrored = () => getComputedStyle(root.current!).direction === "rtl"

  function drag(event: PointerEvent) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    const box = root.current!.getBoundingClientRect()
    const x = mirrored() ? box.right - event.clientX : event.clientX - box.left
    setMoved(fit((x / box.width) * 100))
  }
  function press(event: KeyboardEvent) {
    const forward = mirrored() ? "ArrowLeft" : "ArrowRight"
    const back = mirrored() ? "ArrowRight" : "ArrowLeft"
    const next = event.key === forward ? size + 2 : event.key === back ? size - 2 : event.key === "Home" ? min : event.key === "End" ? max : event.key === "Enter" ? defaultSize : null
    if (next === null) return
    event.preventDefault()
    setMoved(fit(next))
    store(fit(next))
  }

  return (
    <div className={cn("@container w-full min-w-0", className)}>
      <div ref={root} style={{ "--first": `${size}%` } as CSSProperties} className="grid h-full grid-cols-1 @lg:grid-cols-[minmax(0,var(--first))_auto_minmax(0,1fr)]">
        <div id={id} className="min-w-0 overflow-auto">{first}</div>
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label={label}
          aria-controls={id}
          aria-valuenow={Math.round(size)}
          aria-valuemin={min}
          aria-valuemax={max}
          tabIndex={0}
          onKeyDown={press}
          onPointerDown={(event) => { if (event.button === 0) event.currentTarget.setPointerCapture(event.pointerId) }}
          onPointerMove={drag}
          onLostPointerCapture={() => store(size)}
          onDoubleClick={() => { setMoved(defaultSize); store(defaultSize) }}
          className="group/handle relative z-10 -mx-1.5 hidden w-3 cursor-col-resize touch-none place-items-center outline-none select-none before:absolute before:inset-y-0 before:left-1/2 before:w-px before:-translate-x-1/2 before:bg-border hover:before:bg-foreground/40 focus-visible:before:w-0.5 focus-visible:before:bg-ring active:before:bg-foreground @lg:grid pointer-coarse:-mx-3 pointer-coarse:w-6"
        >
          <span aria-hidden className="relative h-9 w-2 rounded-[3px] border border-input bg-background group-focus-visible/handle:outline-2 group-focus-visible/handle:outline-offset-2 group-focus-visible/handle:outline-ring group-active/handle:border-foreground group-active/handle:bg-primary" />
        </div>
        <div className="min-w-0 overflow-auto border-t border-border @lg:border-t-0">{second}</div>
      </div>
    </div>
  )
}
