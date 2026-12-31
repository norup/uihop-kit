"use client"

import { useRef, useState, type MouseEvent, type ReactNode } from "react"
import { flushSync } from "react-dom"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button, buttonStyles } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const english = {
  nav: "Pages",
  previous: "Previous",
  next: "Next",
  page: (page: number) => `Page ${page}`,
  position: (page: number, pages: number) => `Page ${page} of ${pages}`,
  failed: (page: number, still: number) => `Page ${page} did not load. You are still on page ${still}.`,
  more: (count: number) => `Show ${count} more`,
  shown: (shown: number, total: number) => `${shown} of ${total}`,
  all: (total: number) => `All ${total} shown`,
  moreFailed: "The rest did not load. Please try again.",
}

type Shared = {
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

export type PaginationProps = Shared & {
  /** The page you are on. The first is 1. */
  page: number
  pages: number
  /** Return the promise, so that a slow or failed page is shown. */
  onPageChange?: (page: number) => unknown
  /** The address of a page. Every page is then a real link that opens in a new tab. */
  href?: (page: number) => string
}

/** Always seven places in a long list, so that the keys do not move under the pointer. 0 is a gap. */
function places(page: number, pages: number) {
  if (pages <= 7) return Array.from({ length: pages }, (_, index) => index + 1)
  if (page <= 4) return [1, 2, 3, 4, 5, 0, pages]
  if (page >= pages - 3) return [1, 0, pages - 4, pages - 3, pages - 2, pages - 1, pages]
  return [1, 0, page - 1, page, page + 1, 0, pages]
}

/** Goes to any page of a long list. A pressed page goes down at once and comes back up when it did not load. */
export function Pagination({ page, pages, onPageChange, href, messages, className }: PaginationProps) {
  const t = { ...english, ...messages }
  const [going, setGoing] = useState<number>()
  const [failed, setFailed] = useState<{ page: number; still: number }>()
  const busy = useRef(false)
  const shown = going ?? page

  async function go(to: number) {
    if (busy.current || to < 1 || to > pages || to === page) return
    busy.current = true
    setFailed(undefined)
    setGoing(to)
    try {
      await onPageChange?.(to)
    } catch {
      setFailed({ page: to, still: page })
    } finally {
      busy.current = false
      setGoing(undefined)
    }
  }

  function key(to: number, content: ReactNode, name: string, look: string) {
    const off = to < 1 || to > pages
    const shared = {
      "aria-label": name,
      "aria-current": to === shown && look !== step ? ("page" as const) : undefined,
      // It keeps its place and its focus at the first and last page.
      "aria-disabled": off || undefined,
      className: cn(look, off && "opacity-50"),
    }
    if (!href) return <button type="button" {...shared} onClick={() => go(to)}>{content}</button>
    return (
      <a
        {...shared}
        {...(off ? { role: "link", tabIndex: 0 } : { href: href(to) })}
        onClick={(event: MouseEvent) => {
          // Without onPageChange, and with Ctrl, Cmd or Shift, the browser follows the link.
          if (!onPageChange || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          void go(to)
        }}
      >
        {content}
      </a>
    )
  }
  const step = buttonStyles({ variant: "secondary", size: "sm", className: "h-9 px-2.5 pointer-coarse:h-11 pointer-coarse:min-w-11" })
  const number = buttonStyles({
    variant: "ghost",
    size: "sm",
    className:
      "h-9 min-w-9 px-2 tabular-nums pointer-coarse:h-11 pointer-coarse:min-w-11 aria-[current]:bg-primary aria-[current]:text-primary-foreground aria-[current]:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_72%,black),0_1px_0_color-mix(in_oklab,var(--primary)_72%,black)]",
  })

  if (pages <= 1) return null
  return (
    <nav aria-label={t.nav} aria-busy={going !== undefined || undefined} className={cn("@container w-full min-w-0 text-sm text-foreground", className)}>
      <div className="flex items-center justify-between gap-2">
        {key(shown - 1, <><ChevronLeft aria-hidden className="rtl:rotate-180" /><span className="hidden @2xl:inline">{t.previous}</span></>, t.previous, step)}
        <span className={cn("text-center tabular-nums @lg:hidden", going !== undefined && "animate-pulse motion-reduce:animate-none")}>{t.position(shown, pages)}</span>
        <ul className="hidden items-center gap-1 @lg:flex">
          {places(shown, pages).map((to, index) => (
            <li key={index} className={cn(to === going && "animate-pulse motion-reduce:animate-none")}>
              {to ? key(to, to, t.page(to), number) : <span aria-hidden className="grid h-9 min-w-9 place-items-center text-muted-foreground pointer-coarse:min-w-11">…</span>}
            </li>
          ))}
        </ul>
        {key(shown + 1, <><span className="hidden @2xl:inline">{t.next}</span><ChevronRight aria-hidden className="rtl:rotate-180" /></>, t.next, step)}
      </div>
      <p role="status" className="text-center text-destructive">{failed && <span className="block pt-3">{t.failed(failed.page, failed.still)}</span>}</p>
    </nav>
  )
}

export type ShowMoreProps = Shared & {
  shown: number
  total: number
  /** How many come next. */
  step: number
  /** Adds the next ones below. Return the promise, so that a slow or failed load is shown. */
  onMore: () => unknown
}

/** For lists that people read from the top. It says how many are left and when that was all. */
export function ShowMore({ shown, total, step, onMore, messages, className }: ShowMoreProps) {
  const t = { ...english, ...messages }
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)
  const count = useRef<HTMLParagraphElement>(null)
  const button = useRef<HTMLDivElement>(null)

  async function more() {
    setFailed(false)
    setPending(true)
    try {
      await onMore()
    } catch {
      setFailed(true)
    }
    const focused = button.current?.contains(document.activeElement)
    flushSync(() => setPending(false))
    // After the last ones the button is gone. Focus stays here instead of jumping to the top of the page.
    if (focused && !button.current) count.current?.focus()
  }

  return (
    <div className={cn("flex w-full flex-col items-center gap-2 text-center text-sm text-muted-foreground", className)}>
      {shown < total && <div ref={button}><Button variant="secondary" pending={pending} onClick={more}>{t.more(Math.min(step, total - shown))}</Button></div>}
      <p ref={count} role="status" tabIndex={-1} className="tabular-nums outline-none">
        {failed && <span className="block text-destructive">{t.moreFailed}</span>}
        {shown < total ? t.shown(shown, total) : t.all(total)}
      </p>
    </div>
  )
}
