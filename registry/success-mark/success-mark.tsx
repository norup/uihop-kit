import { cn } from "@/lib/utils"

export type SuccessMarkProps = {
  /** For screen readers, when no text next to it says the same. */
  label?: string
  className?: string
}

/** A check that draws itself once, for the end of something that mattered. Set the size with a class such as `size-16`. */
export function SuccessMark({ label, className }: SuccessMarkProps) {
  const draw = "[stroke-dasharray:1] transition-[stroke-dashoffset] ease-out motion-reduce:transition-none starting:[stroke-dashoffset:1]"
  return (
    <svg viewBox="0 0 48 48" fill="none" strokeLinecap="round" strokeLinejoin="round" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={cn("size-12 shrink-0", className)}>
      <circle cx={24} cy={24} r={21} className="origin-center fill-primary forced-colors:fill-[Highlight] transition-[scale,opacity] duration-200 ease-out motion-reduce:transition-none starting:scale-75 starting:opacity-0" />
      <circle cx={24} cy={24} r={21} pathLength={1} strokeWidth={2} transform="rotate(-90 24 24)" style={{ stroke: "color-mix(in oklab, var(--primary) 60%, var(--foreground))" }} className={cn(draw, "duration-400")} />
      <path d="m15 24.5 6.5 6.5L33.5 18" pathLength={1} strokeWidth={4} className={cn(draw, "stroke-primary-foreground forced-colors:stroke-[HighlightText] delay-200 duration-300")} />
    </svg>
  )
}
