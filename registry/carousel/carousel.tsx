"use client"

import { Children, useEffect, useRef, useState, type ReactNode } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"

import { cn } from "@/lib/utils"

const english = {
  previous: "Previous",
  next: "Next",
  position: (first: number, last: number, all: number) => (first === last ? `${first} of ${all}` : `${first}–${last} of ${all}`),
}

export type CarouselProps = {
  /** Says what is inside, such as "Photos of Kestrel". */
  label: string
  /** One child is one slide. */
  children: ReactNode
  /** Width of a slide. Leave a part of the next one in view, because that is how people know there is more. */
  slideClassName?: string
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

const key =
  "grid size-11 touch-manipulation place-items-center rounded-lg border border-input bg-background shadow-[0_4px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] outline-none select-none transition-[translate,box-shadow] duration-100 motion-reduce:transition-none " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring not-aria-disabled:hover:border-foreground/60 not-aria-disabled:active:translate-y-[3px] not-aria-disabled:active:shadow-[0_1px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] " +
  // At the end of the row the key stays down.
  "aria-disabled:translate-y-[3px] aria-disabled:cursor-default aria-disabled:bg-muted aria-disabled:text-muted-foreground aria-disabled:shadow-[0_1px_0_color-mix(in_oklab,var(--input)_55%,var(--background))]"

/** A row that scrolls sideways. The browser does the scrolling, and nothing moves on its own. */
export function Carousel({ label, children, slideClassName = "basis-[86%]", messages, className }: CarouselProps) {
  const t = { ...english, ...messages }
  const slides = Children.toArray(children)
  const track = useRef<HTMLUListElement>(null)
  // Where a pressed key is going, so that quick presses add up.
  const goal = useRef<number | null>(null)
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [view, setView] = useState({ first: 0, last: 0, start: true, end: false })

  function look() {
    const box = track.current
    if (!box) return
    const area = box.getBoundingClientRect()
    // A slide that only looks in does not count, so Next never jumps over it.
    const seen = [...box.children].flatMap((slide, i) => {
      const { left, right, width } = slide.getBoundingClientRect()
      return Math.min(right, area.right) - Math.max(left, area.left) > width * 0.9 ? [i] : []
    })
    // From right to left the browser counts below zero.
    const at = Math.abs(box.scrollLeft)
    setView((now) => {
      const next = { first: seen[0] ?? now.first, last: seen.at(-1) ?? now.last, start: at < 2, end: at + box.clientWidth > box.scrollWidth - 2 }
      return JSON.stringify(next) === JSON.stringify(now) ? now : next
    })
  }
  useEffect(() => {
    look()
    const size = new ResizeObserver(look)
    if (track.current) size.observe(track.current)
    return () => { size.disconnect(); clearTimeout(rest.current) }
  }, [slides.length])

  function go(by: 1 | -1) {
    if (by < 0 ? view.start : view.end) return
    const step = view.last - view.first + 1
    goal.current = Math.max(0, Math.min(slides.length - 1, (goal.current ?? view.first) + by * step))
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    track.current?.children[goal.current]?.scrollIntoView({ behavior: still ? "instant" : "smooth", inline: "start", block: "nearest" })
  }

  if (slides.length === 0) return null
  const more = slides.length > 1 && !(view.start && view.end)
  return (
    <section aria-label={label} aria-roledescription="carousel" className={cn("w-full min-w-0 text-foreground", className)}>
      <ul
        ref={track}
        role="list"
        aria-label={label}
        tabIndex={more ? 0 : undefined}
        onScroll={() => {
          look()
          clearTimeout(rest.current)
          rest.current = setTimeout(() => { goal.current = null }, 150)
        }}
        // The space around the slides keeps their focus outline from being cut off.
        className="-m-1.5 flex snap-x snap-mandatory scroll-px-1.5 gap-3 overflow-x-auto overscroll-x-contain rounded-xl p-1.5 [scrollbar-width:none] outline-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => (
          <li key={i} className={cn("min-w-0 shrink-0 grow-0 snap-start", slides.length === 1 ? "basis-full" : slideClassName)}>{slide}</li>
        ))}
      </ul>
      {more && (
        <div className="mt-4 flex items-center justify-between gap-3 pb-1">
          <p role="status" className="text-sm leading-5 tabular-nums">{t.position(view.first + 1, view.last + 1, slides.length)}</p>
          <div className="flex gap-2">
            <button type="button" aria-label={t.previous} aria-disabled={view.start} className={key} onClick={() => go(-1)}><ArrowLeft aria-hidden className="size-5 stroke-[1.75] rtl:-scale-x-100" /></button>
            <button type="button" aria-label={t.next} aria-disabled={view.end} className={key} onClick={() => go(1)}><ArrowRight aria-hidden className="size-5 stroke-[1.75] rtl:-scale-x-100" /></button>
          </div>
        </div>
      )}
    </section>
  )
}
