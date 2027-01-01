import type { ComponentProps, ReactNode } from "react"
import { ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"

/** Rows that open for more detail. Several can be open, so that people can compare. */
export function Accordion({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("w-full min-w-0 divide-y divide-border border-y border-border text-foreground", className)} {...props} />
}

export type AccordionItemProps = Omit<ComponentProps<"details">, "title" | "open"> & {
  title: ReactNode
  /** The answer in a few words, such as a price. Many people then need not open the row. */
  detail?: ReactNode
  defaultOpen?: boolean
}

/** Uses the browser's own `details`: it opens before scripts load, and typed text inside is kept when it closes. */
export function AccordionItem({ title, detail, defaultOpen, className, children, ...props }: AccordionItemProps) {
  return (
    <details open={defaultOpen} className={cn("group/item", className)} {...props}>
      <summary className="flex min-h-14 list-none items-center gap-3 rounded-lg py-3 text-[15px] leading-6 outline-none focus-visible:outline-hidden select-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring sm:-mx-3 sm:px-3 [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4 [overflow-wrap:anywhere]">
          <span className="font-medium">{title}</span>
          {detail != null && <span className="text-sm text-muted-foreground tabular-nums">{detail}</span>}
        </span>
        <ChevronDown aria-hidden className="size-4 shrink-0 stroke-[1.75] text-muted-foreground transition-transform duration-150 group-open/item:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="max-w-prose pe-7 pb-5 text-sm leading-6 text-pretty text-muted-foreground [overflow-wrap:anywhere]">{children}</div>
    </details>
  )
}
