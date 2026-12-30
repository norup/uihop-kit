"use client"

import { useEffect, useId, useRef, useState, type ReactNode } from "react"
import { Check, Copy } from "lucide-react"

import { Button } from "@/components/ui/button"
import { compareWords, joinTexts } from "@/lib/compare-words"
import { cn } from "@/lib/utils"

const english = {
  title: (person: string) => `${person} changed this too`,
  description: "Nothing is lost. Choose what stays.",
  mine: "Yours",
  theirs: (person: string) => person,
  both: "Keep both",
  allMine: "Keep all of mine",
  allTheirs: (person: string) => `Keep all of ${person}’s`,
  empty: "Empty",
  /** Under a field whose other version changed after the choice. */
  again: (person: string) => `${person} changed this again. Look once more.`,
  copy: "Copy my text",
  copied: "Copied",
  notCopied: "Your browser did not allow copying. Select the text above.",
  save: "Save",
  /** On the button while choices are missing. */
  left: (count: number) => `${count} left to choose`,
  failed: "This was not saved. Your choices are still here.",
}

export type ConflictField = {
  id: string
  /** As in the form: Dock, Notes. */
  label: string
  /** What the person here wrote. */
  mine: string
  /** What is stored now. */
  theirs: string
  /** For long text: allows keeping both. Theirs comes first, then the sentences that only `mine` has. */
  canKeepBoth?: boolean
}

export type ConflictChoice = "mine" | "theirs" | "both"

export type ConflictNoticeProps = {
  /** Who saved the other version. */
  person: string
  /** When they saved it, such as "4 minutes ago". */
  when?: ReactNode
  /** Only the fields where both versions differ. */
  fields: readonly ConflictField[]
  /** Saves the result. Throw an Error with a readable message when it did not work. */
  onSave: (values: Record<string, string>, choices: Record<string, ConflictChoice>) => Promise<unknown> | void
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

type Picked = { choice: ConflictChoice; mine: string; theirs: string }

const keyStyle =
  "relative flex min-w-0 cursor-pointer flex-col gap-1 rounded-lg border border-input bg-background px-3.5 py-2.5 text-start text-[0.9375rem] leading-6 text-foreground transition-[translate,box-shadow,background-color] duration-100 motion-reduce:transition-none " +
  "shadow-[0_5px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] hover:border-foreground/60 active:translate-y-[3px] active:shadow-[0_2px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] " +
  "has-checked:translate-y-[3px] has-checked:border-[color-mix(in_oklab,var(--primary)_72%,black)] has-checked:bg-primary has-checked:text-primary-foreground has-checked:shadow-[0_2px_0_color-mix(in_oklab,var(--primary)_72%,black)] " +
  "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"

const result = (field: ConflictField, choice: ConflictChoice) =>
  choice === "mine" ? field.mine : choice === "theirs" ? field.theirs : joinTexts(field.theirs, field.mine)

/** Two versions of the same thing, side by side. The one that stays is the key that is down. Nothing is chosen for the person. */
export function ConflictNotice({ person, when, fields, onSave, messages, className }: ConflictNoticeProps) {
  const t = { ...english, ...messages }
  const id = useId()
  const [picked, setPicked] = useState<Record<string, Picked>>({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const busy = useRef(false)
  const root = useRef<HTMLElement>(null)

  // A choice counts only for the two texts it was made for.
  const choiceOf = (field: ConflictField) => {
    const pick = picked[field.id]
    return pick && pick.mine === field.mine && pick.theirs === field.theirs ? pick.choice : undefined
  }
  const pick = (list: readonly ConflictField[], choice: ConflictChoice) => {
    setError("")
    setPicked((now) => ({ ...now, ...Object.fromEntries(list.map((f) => [f.id, { choice, mine: f.mine, theirs: f.theirs }])) }))
  }
  const open = fields.filter((field) => !choiceOf(field))

  async function save() {
    if (busy.current) return
    const first = open[0]
    if (first) {
      root.current?.querySelector<HTMLInputElement>(`[data-field="${CSS.escape(first.id)}"] input`)?.focus()
      return
    }
    busy.current = true
    setSaving(true)
    setError("")
    const choices: Record<string, ConflictChoice> = {}
    const values: Record<string, string> = {}
    for (const field of fields) {
      const choice = choiceOf(field)
      if (!choice) continue
      choices[field.id] = choice
      values[field.id] = result(field, choice)
    }
    try {
      await onSave(values, choices)
    } catch (reason) {
      setError((reason instanceof Error && reason.message) || t.failed)
    } finally {
      busy.current = false
      setSaving(false)
    }
  }

  return (
    <section ref={root} aria-labelledby={`${id}-title`} className={cn("@container w-full min-w-0 rounded-xl bg-muted p-4 text-foreground @sm:p-5", className)}>
      <h2 id={`${id}-title`} className="text-xl leading-7 font-semibold tracking-[-0.025em] text-balance [overflow-wrap:anywhere]">{t.title(person)}</h2>
      <p className="mt-0.5 text-[0.9375rem] leading-6 text-muted-foreground">{when && <>{when}. </>}{t.description}</p>
      {fields.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" className="h-auto min-h-8 shrink py-1 whitespace-normal" onClick={() => !saving && pick(fields, "mine")}>{t.allMine}</Button>
          <Button variant="secondary" size="sm" className="h-auto min-h-8 shrink py-1 whitespace-normal" onClick={() => !saving && pick(fields, "theirs")}>{t.allTheirs(person)}</Button>
        </div>
      )}
      <div className="mt-5 grid gap-5">
        {fields.map((field) => {
          const choice = choiceOf(field)
          const again = !choice && picked[field.id] != null
          return (
            <fieldset key={field.id} data-field={field.id} disabled={saving} className="min-w-0">
              <legend className="mb-2 text-sm leading-5 font-medium [overflow-wrap:anywhere]">{field.label}</legend>
              <div className="grid gap-x-2 gap-y-3 pb-[5px] @sm:grid-cols-2">
                {(["mine", "theirs"] as const).map((side) => (
                  <label key={side} className={keyStyle}>
                    <Radio name={`${id}-${field.id}`} checked={choice === side} onPick={() => pick([field], side)} />
                    <span className="text-[0.8125rem] leading-5 font-medium opacity-80 [overflow-wrap:anywhere]">{side === "mine" ? t.mine : t.theirs(person)}</span>
                    <Version text={field[side]} other={field[side === "mine" ? "theirs" : "mine"]} empty={t.empty} />
                  </label>
                ))}
                {field.canKeepBoth && (
                  <label className={cn(keyStyle, "@sm:col-span-2", choice !== "both" && "items-center")}>
                    <Radio name={`${id}-${field.id}`} checked={choice === "both"} onPick={() => pick([field], "both")} />
                    <span className="font-medium">{t.both}</span>
                    {choice === "both" && <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">{result(field, "both")}</span>}
                  </label>
                )}
              </div>
              <div role="status">{again && <p className="mt-2 text-sm leading-5 font-medium">{t.again(person)}</p>}</div>
              {/* The person's own words are about to go. This is the moment to offer them. */}
              {choice === "theirs" && field.mine.trim().length > 40 && <CopyText text={field.mine} words={t} />}
            </fieldset>
          )
        })}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button className="h-auto min-h-10 max-w-full shrink py-2 whitespace-normal" variant={open.length > 0 ? "secondary" : "primary"} pending={saving} onClick={save}>{open.length > 0 ? t.left(open.length) : t.save}</Button>
        <p role="alert" className="min-w-0 text-sm leading-5 text-destructive empty:hidden">{error}</p>
      </div>
    </section>
  )
}

function Radio({ name, checked, onPick }: { name: string; checked: boolean; onPick: () => void }) {
  return <input type="radio" name={name} checked={checked} onChange={onPick} className="pointer-events-none absolute inset-0 size-full appearance-none rounded-lg outline-none" />
}

/** The words that differ are underlined, so nobody has to search for them. */
function Version({ text, other, empty }: { text: string; other: string; empty: string }) {
  if (!text.trim()) return <span className="italic opacity-80">{empty}</span>
  return (
    <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">
      {compareWords(text, other).map((piece, index) =>
        piece.changed ? <mark key={index} className="bg-transparent font-semibold text-inherit underline decoration-2 underline-offset-4">{piece.text}</mark> : piece.text
      )}
    </span>
  )
}

function CopyText({ text, words }: { text: string; words: typeof english }) {
  const [state, setState] = useState<"" | "copied" | "failed">("")
  useEffect(() => {
    if (state !== "copied") return
    const timer = setTimeout(() => setState(""), 2500)
    return () => clearTimeout(timer)
  }, [state])
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <Button variant="ghost" size="sm" className="-ms-3" onClick={() => void Promise.resolve().then(() => navigator.clipboard.writeText(text)).then(() => setState("copied"), () => setState("failed"))}>
        {state === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}
        {state === "copied" ? words.copied : words.copy}
      </Button>
      <span role="status" className="text-sm leading-5">{state === "copied" ? <span className="sr-only">{words.copied}</span> : state === "failed" && words.notCopied}</span>
    </div>
  )
}
