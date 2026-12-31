import type { ComponentProps, ReactNode } from "react"

import { cn } from "@/lib/utils"

export type TopBarProps = Omit<ComponentProps<"header">, "title" | "children"> & {
  /** The name of the page, as its only `h1`. */
  title: ReactNode
  /** Where the page belongs, such as our Breadcrumbs. */
  breadcrumbs?: ReactNode
  /** The one main action of the page. */
  action?: ReactNode
  /** The `id` of the element after the bar. Adds a link for keyboard users that skips to it. */
  contentId?: string
  skipLabel?: string
}

/** The top of a page: its name, where it belongs and one main action. */
export function TopBar({ title, breadcrumbs, action, contentId, skipLabel = "Skip to content", className, ...props }: TopBarProps) {
  return (
    <header {...props} className={cn("flex w-full flex-wrap items-end justify-between gap-x-6 gap-y-4 border-b border-border pb-5 text-foreground", className)}>
      {contentId && (
        <a href={`#${contentId}`} className="fixed start-3 top-3 z-50 -translate-y-20 rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background outline-none focus:translate-y-0">
          {skipLabel}
        </a>
      )}
      {/* A long title breaks into lines. The action moves below it only when the bar is too narrow for both. */}
      <div className="min-w-0 flex-1 basis-40">
        {breadcrumbs && <div className="mb-1">{breadcrumbs}</div>}
        <h1 className="text-2xl leading-8 font-semibold tracking-[-0.03em] text-balance [overflow-wrap:anywhere] sm:text-3xl sm:leading-10">{title}</h1>
      </div>
      {action && <div className="max-w-full shrink-0 pb-1">{action}</div>}
    </header>
  )
}
