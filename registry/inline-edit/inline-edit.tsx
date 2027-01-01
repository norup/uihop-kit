"use client"

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react"
import { Check, Pencil, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

const english = {
  edit: "Edit",
  save: "Save",
  cancel: "Cancel",
  saved: "Saved",
  failed: "Not saved. Your text is still here.",
  changed: (value: string) => `Someone changed this to “${value}”. Saving replaces it.`,
}

export type InlineEditProps = {
  label: string
  /** The saved text. */
  value: string
  /** Saves the text. Throw an Error with a message that people can read. */
  onSave: (value: string) => Promise<unknown>
  /** Return what to correct. Nothing is sent until it is right. */
  validate?: (value: string) => string | undefined
  /** Shown when there is no text, such as "Add a note". */
  placeholder?: string
  /** For text of several lines. Enter then starts a new line, and Ctrl or Command with Enter saves. */
  multiline?: boolean
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

/** Text that turns into a field in the same place. Nothing is saved or lost without a clear Save or Cancel. */
export function InlineEdit({ label, value, onSave, validate, placeholder = "Add text", multiline = false, messages, className }: InlineEditProps) {
  const t = { ...english, ...messages }
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const [draft, setDraft] = useState<string | null>(null)
  const [before, setBefore] = useState(value)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [justSaved, setJustSaved] = useState(false)
  const editing = draft !== null

  // Show our own save at once, even if the parent loads the new value later. A new value from the parent wins.
  const [current, setCurrent] = useState(value)
  const [given, setGiven] = useState(value)
  if (value !== given) {
    setGiven(value)
    setCurrent(value)
  }

  // Focus follows the person into the field and back to the text.
  const was = useRef(false)
  useEffect(() => {
    if (was.current === editing) return
    was.current = editing
    const target = root.current?.querySelector<HTMLElement>(editing ? "input, textarea" : "button")
    target?.focus()
    if (target instanceof HTMLInputElement) target.select()
    if (target instanceof HTMLTextAreaElement) target.setSelectionRange(target.value.length, target.value.length)
  }, [editing])

  function open() {
    setBefore(current)
    setDraft(current)
    setError("")
    setJustSaved(false)
  }
  async function save() {
    if (draft === null || saving) return
    const next = draft.trim()
    const problem = validate?.(next)
    if (problem) return setError(problem)
    if (next === current) return setDraft(null)
    setSaving(true)
    setError("")
    try {
      await onSave(next)
      setCurrent(next)
      setDraft(null)
      setJustSaved(true)
    } catch (reason) {
      setError((reason instanceof Error && reason.message) || t.failed)
      root.current?.querySelector<HTMLElement>("input, textarea")?.focus()
    } finally {
      setSaving(false)
    }
  }
  function cancel() {
    if (!saving) setDraft(null)
  }
  function keys(event: KeyboardEvent) {
    // Safari ends the composition first, and then sends the same Enter with code 229.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    if (event.key === "Escape") {
      // Leaves this field only, not the dialog around it.
      event.preventDefault()
      event.stopPropagation()
      cancel()
    } else if (event.key === "Enter" && (event.target as Element).matches("input, textarea") && (!multiline || event.metaKey || event.ctrlKey)) {
      // This also stops Enter from sending a form around it.
      event.preventDefault()
      void save()
    }
  }

  const note = error || (editing && !saving && current !== before ? t.changed(current) : "")
  const field = {
    id,
    value: draft ?? "",
    readOnly: saving,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": `${id}-note`,
  }
  const actions = (
    <>
      <Button variant="ghost" size="icon-sm" aria-label={t.cancel} aria-disabled={saving} className={cn(saving && "opacity-50")} onClick={cancel}><X aria-hidden /></Button>
      <Button size="sm" pending={saving} onClick={() => void save()}>{t.save}</Button>
    </>
  )

  return (
    <div ref={root} className={cn("w-full min-w-0 text-foreground", className)} onKeyDown={editing ? keys : undefined}>
      {editing ? <label htmlFor={id} className="block w-fit px-3 text-sm leading-5 text-muted-foreground">{label}</label> : <span id={`${id}-label`} className="block px-3 text-sm leading-5 text-muted-foreground">{label}</span>}
      {!editing ? (
        // The same box as the field, so the text does not move when editing starts.
        <button
          type="button"
          aria-labelledby={`${id}-label ${id}-value ${id}-edit`}
          onClick={open}
          onBlur={() => setJustSaved(false)}
          className={cn(
            "flex w-full min-w-0 gap-2 rounded-lg border border-transparent px-3 text-start text-base leading-normal outline-none hover:border-input focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring sm:pointer-fine:text-sm sm:leading-normal",
            multiline ? "min-h-10 items-start py-2.5" : "h-10 items-center pointer-coarse:h-11"
          )}
        >
          <span id={`${id}-value`} className={cn("min-w-0 flex-1", multiline ? "whitespace-pre-wrap [overflow-wrap:anywhere]" : "truncate", !current && "text-muted-foreground")}>{current || placeholder}</span>
          <span id={`${id}-edit`} className="sr-only">{t.edit}</span>
          {justSaved ? <Check aria-hidden className="h-[1lh] w-4 shrink-0 stroke-2" /> : <Pencil aria-hidden className="h-[1lh] w-4 shrink-0 stroke-[1.75] text-muted-foreground" />}
        </button>
      ) : multiline ? (
        <>
          <Textarea {...field} autoGrow rows={2} onChange={(event) => setDraft(event.currentTarget.value)} />
          <div className="mt-2 flex justify-end gap-1">{actions}</div>
        </>
      ) : (
        <Input {...field} autoComplete="off" className="pe-1" end={<span className="flex gap-1 text-foreground">{actions}</span>} onChange={(event) => setDraft(event.currentTarget.value)} />
      )}
      <p id={`${id}-note`} aria-live="polite" className={cn("px-3 text-sm leading-5 [overflow-wrap:anywhere]", note && "mt-1.5", error ? "text-destructive" : "text-muted-foreground")}>{note}</p>
      <span role="status" className="sr-only">{justSaved && t.saved}</span>
    </div>
  )
}
