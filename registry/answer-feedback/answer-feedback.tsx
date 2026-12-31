"use client"

import { useId, useRef, useState } from "react"
import { ThumbsDown, ThumbsUp } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

const english = {
  question: "Was this answer helpful?",
  yes: "Helpful",
  no: "Not helpful",
  why: "What was wrong?",
  note: "What did you expect? (optional)",
  send: "Send",
  thanks: "Thank you.",
  /** After "Not helpful", before the reasons are sent. */
  noted: "Noted. A reason helps to fix it.",
  failed: "This was not sent. Try again.",
}

export type AnswerFeedbackValue = { helpful: boolean; reasons: string[]; note: string }

export type AnswerFeedbackProps = {
  /** Called at the first press, and again with the reasons. Replace the earlier value. Throw an Error with a readable message when it did not work. */
  onSend: (value: AnswerFeedbackValue) => Promise<unknown> | void
  /** What can be wrong with an answer here. */
  reasons?: readonly string[]
  /** What this person said on an earlier visit. */
  defaultHelpful?: boolean
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

const key = (down: boolean) => cn(
  "inline-flex min-h-9 max-w-full min-w-0 cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-start text-sm leading-5 font-medium transition-[translate,box-shadow] duration-100 [overflow-wrap:anywhere] motion-reduce:transition-none pointer-coarse:min-h-11",
  down
    ? "translate-y-[2px] border-[color-mix(in_oklab,var(--primary)_72%,black)] bg-primary text-primary-foreground shadow-[0_1px_0_color-mix(in_oklab,var(--primary)_72%,black)]"
    : "border-input bg-background text-foreground shadow-[0_3px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] hover:border-foreground/60"
)

/** One press is enough and is sent at once. Only "Not helpful" asks for a reason, right here under the answer. */
export function AnswerFeedback({ onSend, reasons = ["Wrong", "Out of date", "Something is missing", "Too long"], defaultHelpful, messages, className }: AnswerFeedbackProps) {
  const t = { ...english, ...messages }
  const id = useId()
  const [helpful, setHelpful] = useState<boolean | undefined>(defaultHelpful)
  const [asking, setAsking] = useState(false)
  const [picked, setPicked] = useState<string[]>([])
  const [note, setNote] = useState("")
  const [sending, setSending] = useState(false)
  const [news, setNews] = useState("")
  const [error, setError] = useState("")
  const busy = useRef(false)
  const status = useRef<HTMLParagraphElement>(null)

  async function send(value: AnswerFeedbackValue) {
    if (busy.current) return false
    busy.current = true
    setSending(true)
    setError("")
    setNews("")
    try {
      await onSend(value)
      return true
    } catch (reason) {
      setError((reason instanceof Error && reason.message) || t.failed)
      return false
    } finally {
      busy.current = false
      setSending(false)
    }
  }

  async function choose(next: boolean) {
    if (busy.current || next === helpful) return
    const before = helpful
    setHelpful(next)
    if (!(await send({ helpful: next, reasons: [], note: "" }))) return setHelpful(before)
    setAsking(!next)
    setNews(next ? t.thanks : t.noted)
  }

  async function explain() {
    if (!(await send({ helpful: false, reasons: picked, note: note.trim() }))) return
    setAsking(false)
    setNews(t.thanks)
    status.current?.focus()
  }

  return (
    <section aria-label={t.question} className={cn("w-full min-w-0 text-foreground", className)}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-3 pb-[3px]">
        {([[true, t.yes, ThumbsUp], [false, t.no, ThumbsDown]] as const).map(([value, word, Icon]) => (
          <button key={word} type="button" aria-pressed={helpful === value} aria-disabled={sending} onClick={() => choose(value)} className={cn(key(helpful === value), "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring")}>
            <Icon aria-hidden className="size-4 shrink-0 stroke-[1.75]" />{word}
          </button>
        ))}
        <p ref={status} tabIndex={-1} role="status" className="min-w-0 ps-1 text-sm leading-5 outline-none">{news}</p>
      </div>
      {asking && (
        <form className="mt-4 max-w-lg" onSubmit={(event) => { event.preventDefault(); void explain() }}>
          <fieldset className="min-w-0" aria-describedby={error ? `${id}-error` : undefined}>
            <legend className="mb-2.5 text-sm leading-5 font-medium">{t.why}</legend>
            <div className="flex flex-wrap gap-x-2 gap-y-3 pb-[3px]">
              {reasons.map((reason) => {
                const on = picked.includes(reason)
                return (
                  <label key={reason} className={cn(key(on), "relative has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring")}>
                    <input type="checkbox" checked={on} onChange={() => setPicked(on ? picked.filter((r) => r !== reason) : [...picked, reason])} className="absolute inset-0 size-full cursor-pointer appearance-none rounded-lg outline-none" />
                    {reason}
                  </label>
                )
              })}
            </div>
          </fieldset>
          <Field className="mt-4" label={t.note}>
            <Textarea rows={2} autoGrow maxLength={1000} value={note} readOnly={sending} onChange={(event) => setNote(event.target.value)} />
          </Field>
          <Button type="submit" size="sm" className="mt-3 pointer-coarse:h-11" pending={sending}>{t.send}</Button>
        </form>
      )}
      <p id={`${id}-error`} role="alert" className="mt-3 text-sm leading-5 text-destructive empty:hidden">{error}</p>
    </section>
  )
}
