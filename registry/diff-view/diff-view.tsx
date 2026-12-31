"use client"

import { useId, useMemo, useRef, useState } from "react"
import { Undo2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { applyChoices, diffText, replacesNumber, type DiffChoice, type DiffChoices, type DiffPart } from "./diff-rules"

const english = {
  /** Names the area for screen readers. */
  label: "Proposed changes",
  hint: "Press the words you want. Press them again to change your mind.",
  change: (number: number, total: number) => `Change ${number} of ${total}`,
  before: "Yours",
  after: "Proposed",
  /** On a key, when one side has no words. */
  leaveOut: "Don’t add",
  remove: "Remove",
  sameLine: "Same line",
  newLine: "New line",
  removed: "Removed",
  added: "Added",
  keepRest: "Keep mine for the rest",
  takeRest: "Accept the rest",
  undo: "Undo",
  /** On the main button while choices are missing. Pressing it goes to the next one. */
  left: (count: number) => `${count} left to decide`,
  ready: "Every change is decided",
  apply: "Use this text",
  /** On the main button when nothing was accepted. */
  applyNothing: "Keep my text as it was",
  /** Above the buttons while such changes are open. A wrong date or price is easy to miss. */
  numbers: (count: number) => (count === 1 ? "1 change replaces a number. Check it first." : `${count} changes replace a number. Check them first.`),
  failed: "This was not saved. Your choices are still here.",
  writing: "Writing a proposal…",
  stopped: "The proposal stopped early. You see the changes it finished. The rest of your text stays.",
  same: "No changes. The text stays as it is.",
  empty: "The proposal is empty. Your text stays as it is.",
}

export type DiffViewProps = {
  /** The text as it is now. */
  before: string
  /** The proposed text. It is shown as text, never as HTML. */
  after: string
  /** `writing` shows the proposal as it grows, without choices. `stopped` offers only its whole sentences. */
  status?: "writing" | "stopped" | "ready"
  /** Gets the text exactly as the person decided it. Throw an Error with a readable message when it did not work. Without it, the changes can only be read. */
  onApply?: (text: string, count: { accepted: number; kept: number }) => Promise<unknown> | void
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

type Change = Extract<DiffPart, { kind: "change" }>

const key =
  "cursor-pointer whitespace-pre-line rounded-md border border-input bg-background px-1.5 py-0.5 box-decoration-clone shadow-[0_3px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] hover:border-foreground active:shadow-[0_1px_0_color-mix(in_oklab,var(--input)_55%,var(--background))]"
const focus = "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"

/** Long words or several lines get a place of their own instead of standing inside the sentence. */
const isLong = ({ before, after }: Change) => [before, after].some((text) => text.length > 90 || (!!text.trim() && text.includes("\n")))

/** Both versions stand in the text as keys. The one you press sinks in and becomes the text, so what you read is what you get. */
export function DiffView({ before, after, status = "ready", onApply, messages, className }: DiffViewProps) {
  const t = { ...english, ...messages }
  const id = useId()
  const [choices, setChoices] = useState<DiffChoices>({})
  const [past, setPast] = useState<DiffChoices[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const busy = useRef(false)
  const text = useRef<HTMLDivElement>(null)
  const main = useRef<HTMLButtonElement>(null)

  const writing = status === "writing"
  const parts = useMemo(() => (writing ? [] : diffText(before, after, status === "stopped")), [before, after, status, writing])
  const changes = parts.filter((part) => part.kind === "change")
  const open = changes.filter((change) => !choices[change.id])
  const accepted = changes.filter((change) => choices[change.id] === "after").length
  const numbers = open.filter(replacesNumber).length
  const canChoose = !!onApply

  function decide(next: DiffChoices) {
    if (busy.current) return
    setError("")
    setPast([...past, choices])
    setChoices(next)
  }
  function decideRest(choice: DiffChoice) {
    decide({ ...choices, ...Object.fromEntries(open.map((change) => [change.id, choice])) })
    main.current?.focus() // the pressed button is about to disappear
  }
  function undo() {
    const last = past.at(-1)
    if (!last || busy.current) return
    setError("")
    setChoices(last)
    setPast(past.slice(0, -1))
    if (past.length === 1) main.current?.focus()
  }
  async function apply() {
    if (busy.current || !onApply) return
    if (open.length > 0) {
      text.current?.querySelector<HTMLInputElement>("[data-open] input")?.focus()
      return
    }
    busy.current = true
    setSaving(true)
    setError("")
    try {
      await onApply(applyChoices(parts, choices), { accepted, kept: changes.length - accepted })
    } catch (reason) {
      setError((reason instanceof Error && reason.message) || t.failed)
    } finally {
      busy.current = false
      setSaving(false)
    }
  }

  const emptyProposal = status === "ready" && !after.trim() && !!before.trim()
  const note = writing ? t.writing : emptyProposal ? t.empty : status === "stopped" ? t.stopped : changes.length === 0 ? t.same : canChoose ? t.hint : ""
  const choosing = canChoose && !writing && !emptyProposal && changes.length > 0
  const body = "text-base leading-8 whitespace-pre-wrap [overflow-wrap:anywhere]"

  return (
    <section aria-label={t.label} aria-busy={writing} className={cn("w-full min-w-0 text-foreground", className)}>
      {note && <p className={cn("mb-3 text-sm leading-5", status === "stopped" ? "font-medium" : "text-muted-foreground")}>{note}</p>}
      {writing || emptyProposal ? (
        <div dir="auto" className={body}>{writing ? after : before}</div>
      ) : (
        <div ref={text} dir="auto" className={body}>
          {parts.map((part, index) => {
            if (part.kind === "same") {
              // A long pair has its own lines, so the line breaks around it are not needed as well.
              const near = (other?: DiffPart) => other?.kind === "change" && isLong(other) && !choices[other.id]
              const start = near(parts[index - 1]) ? part.text.trimStart() : part.text
              return <span key={index}>{near(parts[index + 1]) ? start.trimEnd() : start}</span>
            }
            const number = changes.indexOf(part) + 1
            if (!canChoose) return <Marked key={part.id} change={part} words={t} />
            return (
              <Pair
                key={part.id}
                change={part}
                name={`${id}-${number}`}
                label={t.change(number, changes.length)}
                choice={choices[part.id]}
                words={t}
                onChoose={(choice) => {
                  const { [part.id]: old, ...others } = choices
                  decide(old === choice ? others : { ...choices, [part.id]: choice })
                }}
              />
            )
          })}
        </div>
      )}
      {choosing && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {numbers > 0 && <p className="mb-1 w-full text-sm leading-5 font-medium">{t.numbers(numbers)}</p>}
          <Button ref={main} variant={open.length > 0 ? "secondary" : "primary"} pending={saving} onClick={apply} className="h-auto min-h-10 max-w-full shrink py-2 whitespace-normal">
            {open.length > 0 ? t.left(open.length) : accepted > 0 ? t.apply : t.applyNothing}
          </Button>
          {open.length > 0 && <Button variant="secondary" onClick={() => decideRest("after")} className="h-auto min-h-10 max-w-full shrink py-2 whitespace-normal">{t.takeRest}</Button>}
          {open.length > 0 && <Button variant="secondary" onClick={() => decideRest("before")} className="h-auto min-h-10 max-w-full shrink py-2 whitespace-normal">{t.keepRest}</Button>}
          {past.length > 0 && !saving && <Button variant="ghost" onClick={undo}><Undo2 aria-hidden className="rtl:-scale-x-100" />{t.undo}</Button>}
        </div>
      )}
      <p role="alert" className="mt-2 text-sm leading-5 text-destructive empty:hidden">{error}</p>
      {/* Speaks after a choice, not for every word that arrives. */}
      <p role="status" className="sr-only">{writing ? t.writing : choosing && past.length > 0 ? (open.length > 0 ? t.left(open.length) : t.ready) : ""}</p>
    </section>
  )
}

/** The words on a key. A side without words says what choosing it does. */
function wordsOf(change: Change, side: DiffChoice, t: typeof english) {
  const own = change[side]
  if (own.trim()) return own.trim()
  if (change.before.trim() || change.after.trim()) return side === "before" ? t.leaveOut : t.remove
  return own.includes("\n") ? t.newLine : t.sameLine
}

const spaceBefore = (text: string) => text.match(/^\s*/)?.[0] ?? ""
const spaceAfter = (text: string) => (text.trim() ? (text.match(/\s*$/)?.[0] ?? "") : "")

function Pair({ change, name, label, choice, words: t, onChoose }: {
  change: Change; name: string; label: string; choice?: DiffChoice; words: typeof english; onChoose: (choice: DiffChoice) => void
}) {
  const long = !choice && isLong(change)
  const shown = choice ? change[choice] : change.after.trim() ? change.after : change.before
  return (
    <>
      {long ? "" : choice ? spaceBefore(shown) : spaceBefore(shown) && " "}
      <span role="radiogroup" aria-label={label} data-open={choice ? undefined : ""} className={cn(long && "my-3 grid gap-3")}>
        {(["before", "after"] as const).map((side) => {
          const has = !!change[side].trim()
          const face = wordsOf(change, side, t)
          return (
            <span key={side} className={cn(long && "block")}>
              {!choice && !long && side === "after" && " "}
              <label
                className={cn(
                  "relative",
                  focus,
                  !choice && [key, long && "block px-3 py-2 leading-7", side === "after" ? "font-medium" : "text-muted-foreground", side === "before" && has && "line-through decoration-1", !has && "text-sm"],
                  choice === side && "cursor-pointer rounded-sm hover:bg-muted",
                  choice === side && has && (side === "after"
                    ? "underline decoration-[color-mix(in_oklab,var(--primary)_72%,black)] decoration-2 underline-offset-4 dark:decoration-primary"
                    : "underline decoration-input decoration-dotted decoration-2 underline-offset-4"),
                  choice && choice !== side && "sr-only"
                )}
              >
                <input
                  type="radio" name={name} checked={choice === side} onChange={() => {}} onClick={() => onChoose(side)}
                  // Browsers ignore Space on a chosen radio. Here it opens the change again, as a click does.
                  onKeyDown={(event) => { if (event.key === " " && choice === side) { event.preventDefault(); if (!event.repeat) onChoose(side) } }}
                  className="sr-only"
                />
                <span className="sr-only">{side === "before" ? t.before : t.after}: </span>
                {/* Chosen, but without words: a small mark stays, so the choice can be taken back. */}
                {choice && !has
                  ? <><span className="sr-only">{face}</span><Undo2 aria-hidden className="mx-0.5 inline size-6 rounded-md border border-dashed border-input p-1 align-middle text-muted-foreground rtl:-scale-x-100" /></>
                  : face}
              </label>
            </span>
          )
        })}
      </span>
      {long ? "" : choice ? spaceAfter(shown) : spaceAfter(shown) && " "}
    </>
  )
}

function Marked({ change, words: t }: { change: Change; words: typeof english }) {
  const { before, after } = change
  const both = !!before.trim() && !!after.trim()
  const shown = after.trim() ? after : before
  if (!shown.trim()) return <span>{after}</span>
  return (
    <span>
      {spaceBefore(shown)}
      {before.trim() && <del className="text-muted-foreground decoration-1"><span className="sr-only">{t.removed}: </span>{before.trim()}</del>}
      {both && " "}
      {after.trim() && <ins className="font-medium underline decoration-[color-mix(in_oklab,var(--primary)_72%,black)] decoration-2 underline-offset-4 dark:decoration-primary"><span className="sr-only">{t.added}: </span>{after.trim()}</ins>}
      {spaceAfter(shown)}
    </span>
  )
}
