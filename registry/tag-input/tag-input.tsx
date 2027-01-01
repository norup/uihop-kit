"use client"

import { CircleAlert, X } from "lucide-react"
import { useId, useRef, useState, type ReactNode } from "react"
import { cn } from "@/lib/utils"

export type TagDraft = { tags: string[]; text: string }
export type TagInputProps = {
  label: ReactNode
  name?: string
  placeholder?: string
  value?: TagDraft
  onValueChange?: (next: TagDraft) => void
  defaultTags?: string[]
  maxTags?: number
  /** Return a short correction for an invalid value. */
  validate?: (tag: string) => string | undefined
  /** Override to recognize a pasted list, such as email addresses separated by spaces. */
  split?: (paste: string) => string[]
  hint?: ReactNode
  error?: ReactNode
  disabled?: boolean
  className?: string
}

const separate = (text: string) => text.split(/[,;\r\n]+/)
const unique = (items: string[]) => [...new Set(items.map(x => x.trim()).filter(Boolean))]

/** Include unfinished text on submit, even if Enter was never pressed. */
export function tagValues({ tags, text }: TagDraft) {
  return unique([...tags, text])
}

export function TagInput({
  label, name, placeholder, value, defaultTags = [], maxTags, onValueChange, validate, split = separate, hint, error, disabled, className,
}: TagInputProps) {
  const [local, setLocal] = useState<TagDraft>(() => ({ tags: unique(defaultTags), text: "" }))
  const [limit, setLimit] = useState("")
  const [feedback, setFeedback] = useState("")
  const input = useRef<HTMLInputElement>(null)
  const id = useId()
  const draft = value ?? local
  const { tags, text } = draft
  const problems = tags.map(tag => validate?.(tag))
  const issue = error || limit || problems.find(Boolean)
  function change(next: TagDraft, note = "") {
    if (value === undefined) setLocal(next)
    setLimit("")
    setFeedback(note)
    onValueChange?.(next)
  }
  function commit(parts: string[]) {
    const added = unique([...tags, ...parts])
    if (maxTags !== undefined && added.length > maxTags) {
      setLimit(`Add up to ${maxTags} at a time. Try a smaller list.`)
      return
    }
    const count = added.length - tags.length
    const duplicate = parts.filter(x => x.trim()).length > count
    change({ tags: added, text: "" }, (count ? count + " added. " : "") + (duplicate ? "Duplicates skipped." : ""))
  }
  function take(index: number, edit: boolean) {
    const tag = tags[index]!
    const rest = tags.filter((_, i) => i !== index)
    change({ tags: edit ? unique([...rest, text]) : rest, text: edit ? tag : text }, edit ? "Editing " + tag : "Removed " + tag)
    input.current?.focus()
  }

  return (
    <div className={cn("min-w-0 text-foreground", disabled && "opacity-60", className)}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">{label}</label>
      <div
        className={cn("flex max-h-52 min-h-14 cursor-text flex-wrap items-center gap-1.5 overflow-auto rounded-lg border border-input bg-background p-2 focus-within:border-ring focus-within:ring-1 focus-within:ring-ring", issue && "border-destructive focus-within:border-destructive focus-within:ring-destructive")}
        onClick={(e) => { if (e.target === e.currentTarget) input.current?.focus() }}
      >
        {tags.map((tag, i) => (
          <span key={tag} className={cn("inline-flex max-w-full items-stretch rounded-md bg-muted shadow-[0_2px_0_var(--border)]", problems[i] && "bg-destructive/10 text-destructive")}>
            <button type="button" disabled={disabled} aria-label={`Edit ${tag}${problems[i] ? ". " + problems[i] : ""}`} onClick={() => take(i, true)}
              className="flex min-h-8 min-w-0 items-center gap-1.5 rounded-md ps-2.5 text-start text-sm font-medium [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-ring">
              {problems[i] && <CircleAlert aria-hidden className="size-4 shrink-0" />}<bdi>{tag}</bdi>
            </button>
            <button type="button" aria-label={`Remove ${tag}`} disabled={disabled} onClick={() => take(i, false)}
              className="grid min-h-8 w-8 shrink-0 place-items-center rounded-md hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-ring">
              <X aria-hidden className="size-3.5" />
            </button>
          </span>
        ))}
        <input id={id} ref={input} value={text} placeholder={tags.length ? undefined : placeholder} disabled={disabled}
          autoComplete="off" spellCheck={false} autoCapitalize="none" aria-invalid={!!issue} aria-describedby={id + "-note"}
          className="h-9 min-w-[6rem] flex-1 bg-transparent px-1 text-base outline-none placeholder:text-muted-foreground sm:pointer-fine:text-sm"
          onChange={e => {
            const next = e.target.value
            // Phone keyboards do not name the key, so a typed comma is seen only here.
            if (/[,;]$/.test((e.nativeEvent as InputEvent).data ?? "")) commit(split(next))
            else change({ tags, text: next })
          }}
          onPaste={e => {
            const field = e.currentTarget
            const paste = e.clipboardData.getData("text")
            const parts = split(text.slice(0, field.selectionStart ?? 0) + paste + text.slice(field.selectionEnd ?? text.length))
            if (parts.length > 1 || (parts[0] !== paste && !text)) {
              e.preventDefault()
              commit(parts)
            }
          }}
          onKeyDown={e => {
            // Safari ends the composition first, and then sends the same Enter with code 229.
            if (e.nativeEvent.isComposing || e.keyCode === 229) return
            if (["Enter", ",", ";"].includes(e.key)) {
              e.preventDefault()
              if (text.trim()) commit(split(text))
            } else if (e.key === "Backspace" && !text && tags.length && !e.repeat) {
              e.preventDefault()
              take(tags.length - 1, true)
            }
          }}
        />
      </div>
      <div id={id + "-note"} className={cn("mt-2 text-sm leading-5", issue ? "text-destructive" : "text-muted-foreground")} aria-live="polite">
        {issue || hint}<span className="sr-only">{feedback}</span>
      </div>
      {name && !disabled && tagValues(draft).map(tag => <input key={tag} type="hidden" name={name} value={tag} />)}
    </div>
  )
}
