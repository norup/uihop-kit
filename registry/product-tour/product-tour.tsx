"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { Popover } from "@base-ui/react/popover"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const english = {
  position: (at: number, of: number) => `${at} of ${of}`,
  leave: "Leave tour",
  back: "Back",
  next: "Next",
  done: "Done",
}

export type TourStep = {
  /** A CSS selector of the real element, such as "#new-booking". */
  target: string
  /** One sentence: what people can do here. */
  text: string
}

export type ProductTourProps = {
  /** Up to five. A step whose element is not on the page is left out, and the count stays true. */
  steps: readonly TourStep[]
  open: boolean
  /** `finished` is true after the last step, and false when the person left earlier. */
  onOpenChange: (open: boolean, finished: boolean) => void
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

type Stop = { index: number; text: string; element: Element }

const visibleStops = (steps: readonly TourStep[]): Stop[] =>
  steps.flatMap(({ target, text }, index) => {
    const element = document.querySelector(target)
    return element?.getClientRects().length ? [{ index, text, element }] : []
  })

/** Points at real parts of the page, one after the other. The page stays usable all the time. */
export function ProductTour({ steps, open, onOpenChange, messages, className }: ProductTourProps) {
  const t = { ...english, ...messages }
  const [tour, setTour] = useState<{ stops: Stop[]; at: number } | null>(null)
  const before = useRef<HTMLElement | null>(null)
  const popup = useRef<HTMLDivElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const stop = tour?.stops[tour.at]
  const last = !!tour && tour.at === tour.stops.length - 1

  /** Looks at the page again for each step, because parts of it can come and go. */
  function go(by: 1 | -1 | 0) {
    const stops = visibleStops(steps)
    const from = stop?.index ?? -1
    const at = by < 0 ? stops.findLastIndex((one) => one.index < from) : stops.findIndex((one) => (by ? one.index > from : one.index >= from))
    if (at < 0) return onOpenChange(false, by > 0 && !!stop)
    // On the first step "Back" goes away, so the focus moves on.
    if (at === 0) next.current?.focus()
    setTour({ stops, at })
  }
  const latest = useRef(go)
  useLayoutEffect(() => { latest.current = go })

  useLayoutEffect(() => {
    if (!open) return setTour(null)
    before.current = document.activeElement as HTMLElement | null
    latest.current(0)
  }, [open])

  const element = open ? stop?.element : undefined
  useEffect(() => {
    if (!element) return
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    element.scrollIntoView({ block: "center", inline: "nearest", behavior: still ? "instant" : "smooth" })
    // An animation that stands still: it draws the outline and leaves the element's own styles alone.
    const outline = element.animate([{ outline: "3px solid var(--primary)", outlineOffset: "3px" }, { outline: "3px solid var(--primary)", outlineOffset: "3px" }], { duration: 1, fill: "forwards" })
    // The element can be removed or hidden while we point at it.
    const watch = new MutationObserver(() => { if (!element.getClientRects().length) latest.current(0) })
    watch.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden", "style"] })
    return () => { outline.cancel(); watch.disconnect() }
  }, [element])

  return (
    <Popover.Root
      open={open && !!stop}
      onOpenChange={(_, details) => {
        // A press on the page is work, not a wish to leave. Escape is.
        if (details.reason === "escape-key") onOpenChange(false, false)
        else details.cancel()
      }}
    >
      <Popover.Portal>
        <Popover.Positioner anchor={stop?.element} sideOffset={14} collisionPadding={8} arrowPadding={14} className="z-50 outline-none">
          <Popover.Popup
            ref={popup}
            initialFocus={next}
            // Back to where the person was, unless they are already working somewhere else.
            finalFocus={() => (popup.current?.contains(document.activeElement) || document.activeElement === document.body ? before.current : false)}
            className={cn("relative w-76 max-w-(--available-width) rounded-xl border border-border bg-popover p-4 text-popover-foreground shadow-lg outline-none transition-opacity duration-120 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none", className)}
          >
            <Popover.Arrow className="size-3 rotate-45 border-border bg-popover data-[side=bottom]:-top-[6.5px] data-[side=bottom]:border-t data-[side=bottom]:border-l data-[side=left]:-right-[6.5px] data-[side=left]:border-t data-[side=left]:border-r data-[side=right]:-left-[6.5px] data-[side=right]:border-b data-[side=right]:border-l data-[side=top]:-bottom-[6.5px] data-[side=top]:border-r data-[side=top]:border-b" />
            {/* The focus stays on "Next", so the new sentence has to be read out by itself. */}
            <div aria-live="polite" aria-atomic>
              <Popover.Title className="text-sm leading-5 font-normal text-muted-foreground tabular-nums">{tour && t.position(tour.at + 1, tour.stops.length)}</Popover.Title>
              <Popover.Description className="mt-1 text-base leading-6 font-medium text-pretty [overflow-wrap:anywhere]">{stop?.text}</Popover.Description>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {!last && <Button variant="ghost" size="sm" className="-ms-3" onClick={() => onOpenChange(false, false)}>{t.leave}</Button>}
              <div className="ms-auto flex gap-2">
                {!!tour?.at && <Button variant="secondary" size="sm" onClick={() => go(-1)}>{t.back}</Button>}
                <Button ref={next} size="sm" onClick={() => go(1)}>{last ? t.done : t.next}</Button>
              </div>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
