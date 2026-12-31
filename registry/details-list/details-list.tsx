import type { ReactNode } from "react"

import { CopyButton } from "@/components/ui/copy-button"
import { cn } from "@/lib/utils"

export type Detail = {
  name: string
  /** Leave it empty when nobody has filled it in. Zero and "No" are values. */
  value?: ReactNode
  /** The exact text to copy, such as an IBAN without its spaces. Adds a copy button. */
  copy?: string
}

export type DetailsListProps = {
  items: readonly Detail[]
  /** Stands where a value is missing. */
  empty?: string
  copyLabel?: (name: string) => string
  className?: string
}

/** Names and values of one thing. Side by side where there is room, one above the other on a phone. */
export function DetailsList({ items, empty = "Not set", copyLabel = (name) => `Copy ${name}`, className }: DetailsListProps) {
  return (
    <div className={cn("@container w-full min-w-0 text-[0.9375rem] leading-6 text-foreground", className)}>
      <dl className="divide-y divide-border">
        {items.map(({ name, value, copy }) => {
          const missing = value === undefined || value === null || value === ""
          return (
            <div key={name} className="relative grid gap-x-6 py-2.5 @md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <dt className="text-sm leading-6 text-muted-foreground [overflow-wrap:anywhere]">{name}</dt>
              <dd className={cn("min-w-0 whitespace-pre-line [overflow-wrap:anywhere]", copy && "pe-12", missing && "text-muted-foreground")}>
                {missing ? empty : value}
                {copy && <CopyButton value={copy} label={copyLabel(name)} iconOnly className="absolute end-0 top-1/2 -translate-y-1/2" />}
              </dd>
            </div>
          )
        })}
      </dl>
    </div>
  )
}
