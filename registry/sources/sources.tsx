"use client"

import { useId, useRef, useState } from "react"
import { ArrowUpRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { findingOf, groundOf, safeLink, worstOf, type AnswerPart, type Citation, type Finding, type Ground, type Source } from "./source-rules"

export type { AnswerPart, Citation, Source, SourceStatus } from "./source-rules"

const english = {
  title: "Sources",
  supports: "Says this",
  partly: "Says part of this",
  changed: "No longer says this",
  gone: "Page is gone",
  unchecked: "Not checked",
  missing: "Source not found",
  untitled: "Source without a title",
  /** Names a number in the text for screen readers. */
  mark: (number: number | null, finding: string, title: string) => [number === null ? "Source" : `Source ${number}`, title, finding].filter(Boolean).join(", "),
  passage: "In the source",
  passageNow: "It says now",
  passageSaved: "Copy from when it was read",
  noPassage: "No passage was saved. Read the source before you rely on this.",
  missingText: "The answer names a source that does not exist here. Do not rely on this sentence.",
  open: "Open source",
  newTab: "opens in a new tab",
  unsafe: "Its address is not a safe web link, so it cannot be opened.",
  all: (count: number) => `Show all ${count} sources`,
  none: "No sources. Check this answer before you use it.",
  close: "Close",
}

export type SourcesProps = {
  /** The answer, cut into sentences. Leave it out to show only the list. */
  answer?: readonly AnswerPart[]
  /** In the order of their numbers. */
  sources: readonly Source[]
  /** The answer still grows. Sources that are not here yet are then not called missing. */
  writing?: boolean
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

const ground: Record<Ground, string> = {
  firm: "underline decoration-foreground/25 decoration-2",
  loose: "underline decoration-input decoration-dashed decoration-1",
  broken: "underline decoration-destructive decoration-wavy decoration-1",
  none: "",
}
const isTrouble = (finding: Finding | undefined) => finding === "changed" || finding === "missing" || finding === "gone"

/** A sentence stands on its source. The line under it is whole when the source says it, and breaks when it does not. */
export function Sources({ answer, sources, writing = false, messages, className }: SourcesProps) {
  const t = { ...english, ...messages }
  const id = useId()
  const [all, setAll] = useState(false)
  const list = useRef<HTMLUListElement>(null)

  const read = (citation: Citation): Finding => {
    const finding = findingOf(citation, sources)
    return finding === "missing" && writing ? "unchecked" : finding
  }
  const rows = sources.map((source, index) => {
    const findings = (answer ?? []).flatMap((part) => part.citations ?? []).filter((citation) => citation.source === source.id).map(read)
    return { source, number: index + 1, finding: worstOf(findings) }
  })
  // A long list is folded, but never hides a source with a problem.
  const folded = !all && rows.length > 5
  const shown = folded ? rows.filter((row, index) => index < 3 || isTrouble(row.finding)) : rows

  return (
    <div className={cn("w-full min-w-0 text-foreground", className)}>
      {answer && (
        <div dir="auto" aria-busy={writing} className="text-base leading-8 whitespace-pre-wrap [overflow-wrap:anywhere]">
          {answer.map((part, index) => {
            const text = part.text.trimEnd()
            const citations = part.citations ?? []
            const line = cn("underline-offset-[5px]", ground[groundOf(citations.map(read))])
            const tail = citations.length > 0 ? (text.match(/\s(\S{1,16})$/)?.[1] ?? "") : ""
            const marks = citations.map((citation, at) => {
              const position = sources.findIndex((source) => source.id === citation.source)
              return <Mark key={at} citation={citation} finding={read(citation)} source={sources[position]} number={position < 0 ? null : position + 1} writing={writing} words={t} />
            })
            return (
              <span key={index}>
                <span className={line}>{tail ? text.slice(0, -tail.length) : text}</span>
                {/* The first number never stands alone at the start of a line. */}
                {tail ? <span className="whitespace-nowrap"><span className={line}>{tail}</span>{marks[0]}</span> : marks[0]}
                {marks.slice(1)}
                {part.text.slice(text.length)}
              </span>
            )
          })}
        </div>
      )}
      {rows.length > 0 && (
        <section aria-labelledby={`${id}-title`} className={cn(answer && "mt-5 border-t border-border pt-4")}>
          <p id={`${id}-title`} className="text-sm leading-5 font-semibold">{t.title}</p>
          <ul ref={list} tabIndex={-1} aria-labelledby={`${id}-title`} className="mt-1.5 grid gap-0.5 outline-none">
            {shown.map(({ source, number, finding }) => <Row key={source.id} source={source} number={number} finding={finding} words={t} />)}
          </ul>
          {folded && shown.length < rows.length && (
            <Button variant="ghost" size="sm" className="-ms-3 mt-1" onClick={() => { setAll(true); list.current?.focus() }}>{t.all(rows.length)}</Button>
          )}
        </section>
      )}
      {rows.length === 0 && !writing && <p className={cn("text-sm leading-5 font-medium", answer && "mt-4")}>{t.none}</p>}
    </div>
  )
}

function Row({ source, number, finding, words: t }: { source: Source; number: number; finding?: Finding; words: typeof english }) {
  const link = safeLink(source.url)
  return (
    <li className="flex min-w-0 gap-2.5 py-1 text-sm leading-6">
      <span className="min-w-5 shrink-0 text-end text-muted-foreground tabular-nums">{number}</span>
      <div className="min-w-0 [overflow-wrap:anywhere]">
        {link ? (
          <a href={link.href} target="_blank" rel="noopener noreferrer nofollow" className="rounded-sm font-medium underline decoration-input underline-offset-4 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            <bdi>{source.title.trim() || link.host}</bdi><span className="sr-only"> ({t.newTab})</span>
          </a>
        ) : <bdi className="font-medium">{source.title.trim() || t.untitled}</bdi>}
        {/* The real address, because a title can say anything. */}
        {link && <> <bdi dir="ltr" className="text-muted-foreground">{link.host}</bdi></>}
        {finding && finding !== "supports" && <p className={cn("leading-5", isTrouble(finding) ? "font-medium text-destructive" : "text-muted-foreground")}>{t[finding]}</p>}
        {source.url && !link && <p className="leading-5 text-muted-foreground">{t.unsafe}</p>}
      </div>
    </li>
  )
}

function Mark({ citation, finding, source, number, writing, words: t }: { citation: Citation; finding: Finding; source?: Source; number: number | null; writing: boolean; words: typeof english }) {
  const link = safeLink(source?.url)
  const trouble = isTrouble(finding)
  const quote = citation.quote?.trim()
  return (
    <Popover>
      <PopoverTrigger
        aria-label={t.mark(number, t[finding], source?.title ?? "")}
        className={cn(
          "relative ms-1 inline-grid h-6 min-w-6 place-items-center rounded-md border px-1 align-baseline text-xs leading-none font-semibold tabular-nums select-none",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5",
          // A sound source lies flat in the text. One with a problem stands up.
          trouble
            ? "border-destructive bg-background text-destructive shadow-[0_3px_0_color-mix(in_oklab,var(--destructive)_60%,var(--background))] aria-expanded:shadow-[0_1px_0_color-mix(in_oklab,var(--destructive)_60%,var(--background))]"
            : "border-transparent bg-muted text-foreground hover:border-input aria-expanded:border-input",
          (finding === "partly" || finding === "unchecked") && "border-dashed border-input bg-background"
        )}
      >
        <span dir="ltr">{number ?? (writing ? "…" : "?")}{trouble && number !== null && "!"}</span>
      </PopoverTrigger>
      <PopoverContent title={source ? source.title.trim() || link?.host || t.untitled : t.missing} description={link ? <bdi dir="ltr">{link.host}</bdi> : undefined} closeLabel={t.close}>
        {finding !== "missing" && <p className={cn("leading-5 font-semibold", trouble && "text-destructive")}>{t[finding]}</p>}
        {finding === "missing" ? <p className="leading-5">{t.missingText}</p> : quote ? (
          <figure className="mt-2">
            <figcaption className="text-[0.8125rem] leading-5 text-muted-foreground">{finding === "changed" ? t.passageNow : finding === "gone" ? t.passageSaved : t.passage}</figcaption>
            <blockquote dir="auto" className="mt-0.5 border-s-2 border-input ps-3 text-[0.9375rem] leading-6 whitespace-pre-wrap">{quote}</blockquote>
          </figure>
        ) : <p className="mt-1 leading-5">{t.noPassage}</p>}
        {link ? (
          <a href={link.href} target="_blank" rel="noopener noreferrer nofollow" className="mt-3 inline-flex min-h-8 items-center gap-1 rounded-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            {t.open}<ArrowUpRight aria-hidden className="size-4 stroke-[1.75] rtl:-scale-x-100" /><span className="sr-only"> ({t.newTab})</span>
          </a>
        ) : source?.url ? <p className="mt-3 leading-5 text-muted-foreground">{t.unsafe}</p> : null}
      </PopoverContent>
    </Popover>
  )
}
