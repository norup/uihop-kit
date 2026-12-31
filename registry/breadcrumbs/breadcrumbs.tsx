"use client"

import { useRef, useState, type ComponentProps, type ElementType } from "react"
import { flushSync } from "react-dom"
import { ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"

export type Breadcrumb = { label: string; href: string }

export type BreadcrumbsProps = Omit<ComponentProps<"nav">, "children"> & {
  /** The levels above this page, from the top down. Not the page itself: its title is right below. */
  items: readonly Breadcrumb[]
  /** Your router link, such as `Link` from Next.js. */
  link?: ElementType
  label?: string
  /** Name of the "…" button that brings back the levels hidden on a narrow screen. */
  showAllLabel?: string
}

/** The way back up from this page. In a narrow place it keeps the nearest two levels and hides the rest behind "…". */
export function Breadcrumbs({ items, link: Link = "a", label = "Breadcrumbs", showAllLabel = "Show the full path", className, ...props }: BreadcrumbsProps) {
  const [all, setAll] = useState(false)
  const list = useRef<HTMLOListElement>(null)
  // Hiding a single level would only replace one word with a button.
  const hidden = !all && items.length > 3 ? items.length - 2 : 0
  const target = "-mx-1 rounded-md px-1 py-1 outline-none hover:text-foreground hover:underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:py-2.5"
  const arrow = <ChevronRight aria-hidden className="mx-1 size-3.5 shrink-0 stroke-[1.75] rtl:rotate-180" />

  function showAll() {
    // The button disappears, so focus moves to the first level that it brought back.
    flushSync(() => setAll(true))
    list.current?.querySelector("a")?.focus()
  }

  return (
    <nav aria-label={label} className={cn("@container w-full min-w-0 text-sm leading-5 text-muted-foreground", className)} {...props}>
      <ol ref={list} className="flex flex-wrap items-center [overflow-wrap:anywhere]">
        {hidden > 0 && (
          <li className="flex items-center @md:hidden">
            <button type="button" aria-label={showAllLabel} onClick={showAll} className={cn(target, "min-w-8 text-start pointer-coarse:min-w-11")}>…</button>
            {arrow}
          </li>
        )}
        {items.map((item, index) => (
          <li key={item.href} className={cn("flex min-w-0 items-center", index < hidden && "hidden @md:flex")}>
            <Link href={item.href} className={target}>{item.label}</Link>
            {index < items.length - 1 && arrow}
          </li>
        ))}
      </ol>
    </nav>
  )
}
