"use client"

import { NoResults, type NoResultsProps } from "@/components/ui/empty-state"
import { closeWords } from "@/lib/close-words"
import { cn } from "@/lib/utils"

export type SearchNoResultsProps = NoResultsProps & {
  /** What the person typed. */
  search: string
  /** Names that exist and that the other filters still allow. A close one is offered. */
  names: readonly string[]
  /** Searches for the offered name. Move the focus to the search field: the pressed key is gone. */
  onSearch: (name: string) => void
  /** Before the offered names. */
  didYouMean?: string
}

/** A search that found nothing. The likely spelling is the raised key, with the corrected letters underlined. Filters that hide more come after it. */
export function SearchNoResults({ search, names, onSearch, didYouMean = "Did you mean", className, ...rest }: SearchNoResultsProps) {
  const close = closeWords(search, names)
  if (close.length === 0) return <NoResults {...rest} className={className} />
  // With nothing but a typing mistake, the right name is the whole answer.
  const alone = rest.conditions.length < 2
  const text = `“${search.trim()}”`
  return (
    <section className={cn("w-full min-w-0 rounded-xl bg-muted/60 text-center text-foreground", alone && "flex min-h-72 flex-col justify-center py-9", className)}>
      {alone && <div role="status"><h2 className="px-5 text-xl leading-7 font-semibold tracking-[-0.025em] text-balance [overflow-wrap:anywhere]">{rest.messages?.title?.([text]) ?? `Nothing matches ${text}`}</h2></div>}
      <div role="group" aria-label={didYouMean} className={cn("flex flex-wrap items-center justify-center gap-x-3 gap-y-3 px-5", alone ? "pt-5" : "border-b border-border pt-5 pb-6")}>
        <span aria-hidden className={cn("text-[0.9375rem] leading-6", alone && "w-full")}>{didYouMean}</span>
        {close.map(({ name, from, to }) => (
          <button
            key={name}
            type="button"
            onClick={() => onSearch(name)}
            className="min-h-12 max-w-full rounded-lg border border-[color-mix(in_oklab,var(--primary)_72%,black)] bg-primary px-5 py-2 text-lg leading-6 font-semibold tracking-[-0.015em] text-primary-foreground shadow-[0_5px_0_color-mix(in_oklab,var(--primary)_72%,black)] transition-[translate,box-shadow] duration-100 [overflow-wrap:anywhere] hover:brightness-[1.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:translate-y-[3px] active:shadow-[0_2px_0_color-mix(in_oklab,var(--primary)_72%,black)] motion-reduce:transition-none"
          >
            {name.slice(0, from)}
            {to > from && <span className="underline decoration-2 underline-offset-4">{name.slice(from, to)}</span>}
            {name.slice(to)}
          </button>
        ))}
      </div>
      {alone && rest.children && <div className="mt-6 flex flex-wrap justify-center gap-2 px-5">{rest.children}</div>}
      {!alone && <NoResults {...rest} className="min-h-0 bg-transparent pt-6 pb-7" />}
    </section>
  )
}
