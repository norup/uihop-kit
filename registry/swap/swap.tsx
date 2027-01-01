import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export type SwapProps<Name extends string> = {
  /** Everything that can stand here, by name. */
  options: Record<Name, ReactNode>
  /** The name of the one to show. */
  show: NoInfer<Name>
  className?: string
}

/** One text or icon takes the place of another. The room is as large as the largest, so nothing around it moves. */
export function Swap<Name extends string>({ options, show, className }: SwapProps<Name>) {
  const names = Object.keys(options) as Name[]
  const now = names.indexOf(show)
  return (
    <span className={cn("inline-grid items-center justify-items-center align-bottom", className)}>
      {names.map((name, i) => (
        <span
          key={name}
          aria-hidden={i !== now || undefined}
          inert={i !== now}
          className={cn(
            "col-start-1 row-start-1 inline-flex items-center gap-2 transition-[opacity,translate,visibility] duration-150 ease-out motion-reduce:transition-none",
            // Earlier ones wait above, later ones below. So going back also looks like going back.
            i !== now && ["invisible opacity-0", i < now ? "-translate-y-1.5" : "translate-y-1.5"]
          )}
        >
          {options[name]}
        </span>
      ))}
    </span>
  )
}
