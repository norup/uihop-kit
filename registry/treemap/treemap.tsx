"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"
import { layoutTreemap } from "./treemap-layout"

export type TreemapProps = {
  /** What the whole is, such as "Storage by folder". */
  label: string
  /** In any order, up to about fifteen. Parts of zero or less are left out. */
  parts: readonly { name: string; value: number }[]
  format?: Intl.NumberFormatOptions
  locale?: string
  /** The boxes appear once. */
  animate?: boolean
  /** In place of the chart when there is nothing to show. */
  empty?: string
  className?: string
}

/** Many parts of a whole, by area. Press a box to read it, also one that is too small for its name. */
export function Treemap({ label, parts: given, format, locale = "en", animate, empty = "No data yet", className }: TreemapProps) {
  const [chosen, setChosen] = useState("")
  const numbers = new Intl.NumberFormat(locale, { ...(format?.style === "currency" && { trailingZeroDisplay: "stripIfInteger" }), ...format })
  const parts = given.filter((part) => part.value > 0).sort((a, b) => b.value - a.value)
  const total = parts.reduce((sum, part) => sum + part.value, 0)
  const writeShare = (value: number) => new Intl.NumberFormat(locale, { style: "percent", ...(value / total < 0.01 && { maximumSignificantDigits: 1 }) }).format(value / total)
  const boxes = layoutTreemap(parts.map((part) => part.value), 300, 200)
  const now = parts.find((part) => part.name === chosen) ?? parts[0]

  return (
    <div role="group" aria-label={label} className={cn("w-full min-w-0 text-foreground", className)}>
      <p className="text-sm leading-5 text-muted-foreground">{label}</p>
      {!now ? <p className="mt-3 rounded-xl bg-muted/60 px-4 py-10 text-center text-sm text-muted-foreground">{empty}</p> : (
        <>
          <p className="mt-1 text-xl leading-7 font-semibold tracking-[-0.02em] [overflow-wrap:anywhere]">{now.name}</p>
          <p className="text-sm leading-5 tabular-nums">{numbers.format(now.value)}, {writeShare(now.value)}</p>
          <ul className="relative mt-4 aspect-[3/2] w-full">
            {parts.map((part, i) => {
              const box = boxes[i]!
              return (
                <li key={part.name} style={{ insetInlineStart: `${box.left / 3}%`, top: `${box.top / 2}%`, width: `${box.width / 3}%`, height: `${box.height / 2}%` }} className="absolute p-px">
                  <button
                    type="button"
                    aria-pressed={part === now}
                    aria-label={`${part.name}, ${numbers.format(part.value)}, ${writeShare(part.value)}`}
                    onClick={() => setChosen(part.name)}
                    style={{ transitionDelay: animate ? `${i * 25}ms` : undefined }}
                    className={cn(
                      "flex size-full items-start overflow-hidden rounded-[5px] text-start text-[0.8125rem] leading-4 [container-type:size] forced-colors:border forced-colors:aria-pressed:border-4 focus-visible:relative focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
                      part === now ? "bg-primary text-primary-foreground shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_60%,var(--foreground))]" : "bg-foreground/10 hover:bg-foreground/16",
                      animate && "transition-[scale,opacity] duration-300 ease-out motion-reduce:transition-none starting:scale-90 starting:opacity-0"
                    )}
                  >
                    {/* A name that does not fit is left out. Pressing the box shows it above. */}
                    <span className="hidden p-2 [@container_(min-width:4.5rem)_and_(min-height:3.25rem)]:block">
                      <span className="line-clamp-2 font-medium [overflow-wrap:anywhere]">{part.name}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
}
