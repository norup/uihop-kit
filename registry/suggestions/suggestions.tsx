"use client"

import { useId } from "react"

import { cn } from "@/lib/utils"

export type SuggestionsProps = {
  /** Two to four full questions that the agent can really answer with the data of this person. */
  questions: readonly string[]
  /** Gets the question. Put it into the message field, so the person can change it before sending. */
  onPick: (question: string) => void
  title?: string
  className?: string
}

/** Good first questions, for someone in front of an empty field. */
export function Suggestions({ questions, onPick, title = "You could ask", className }: SuggestionsProps) {
  const id = useId()
  if (questions.length === 0) return null
  return (
    <section aria-labelledby={id} className={cn("@container w-full min-w-0 text-foreground", className)}>
      <h3 id={id} className="text-sm leading-5 font-semibold">{title}</h3>
      <ul className="mt-2.5 grid gap-x-3 gap-y-3 pb-1 @md:grid-cols-2">
        {questions.map((question) => (
          <li key={question} className="flex min-w-0">
            <button
              type="button"
              dir="auto"
              onClick={() => onPick(question)}
              className="min-h-14 w-full min-w-0 rounded-lg border border-input bg-background px-4 py-3 text-start text-[0.9375rem] leading-[1.375rem] text-pretty shadow-[0_4px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] transition-[translate,box-shadow] duration-100 [overflow-wrap:anywhere] hover:border-foreground/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:translate-y-[3px] active:shadow-[0_1px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] motion-reduce:transition-none"
            >
              {question}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
