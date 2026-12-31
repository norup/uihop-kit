"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Check, Copy } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

const english = {
  you: "You",
  assistant: "Assistant",
  starting: "Starting an answer…",
  writing: "Writing an answer",
  ready: "The answer is ready",
  /** At the place where the text ends too early. */
  stopped: "Stopped here. This answer is not complete.",
  failed: "The answer broke off here.",
  notSent: "This was not sent.",
  empty: "This answer is empty.",
  copy: "Copy",
  copied: "Copied",
  notCopied: "Your browser did not allow copying. Select the text instead.",
  edit: "Edit",
  editLabel: "Your question",
  editHint: "A new answer replaces the one below.",
  ask: "Ask again",
  cancel: "Cancel",
  retry: "Try again",
  resume: "Continue",
  stop: "Stop",
  showAll: "Show all of it",
  showLess: "Show less",
  actionFailed: "This did not work. Nothing was changed.",
}

type Action = () => Promise<unknown> | void

export type MessageProps = {
  from: "person" | "assistant"
  /** Shown as text, never as HTML. Copy uses it too. */
  text: string
  /** Shown instead of `text`, for example the answer with its sources. */
  children?: ReactNode
  /** `stopped`: the person stopped it. `failed`: it broke, or a question was not sent. */
  status?: "writing" | "done" | "stopped" | "failed"
  /** After a failure: why, in words people can read. */
  error?: ReactNode
  /** The name above the text, when "You" or "Assistant" is not right. */
  name?: string
  /** When it was written, such as "09:41". */
  time?: ReactNode
  /** Only for questions. Sends the changed text. Throw an Error with a readable message when it did not work. */
  onEdit?: (text: string) => Promise<unknown> | void
  onRetry?: Action
  /** After a stop or a failure: goes on from the last word. */
  onContinue?: Action
  /** While the answer is written. */
  onStop?: Action
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

const readable = (reason: unknown, other: string) => (reason instanceof Error && reason.message) || other

/** A question or an answer. The small key at the end is up while the text grows and down when it is complete. A text that stops early shows the cut. */
export function Message({ from, text, children, status = "done", error, name, time, onEdit, onRetry, onContinue, onStop, messages, className }: MessageProps) {
  const t = { ...english, ...messages }
  const person = from === "person"
  const [editing, setEditing] = useState(false)
  const [running, setRunning] = useState("")
  const [problem, setProblem] = useState("")
  const busy = useRef(false)
  const inside = useRef(false)
  const actions = useRef<HTMLDivElement>(null)
  const editButton = useRef<HTMLButtonElement>(null)

  // Stop disappears when it worked. The focus then stays with the actions instead of jumping to the top of the page.
  useEffect(() => {
    if (inside.current && document.activeElement === document.body) actions.current?.focus()
  }, [status])

  const [last, setLast] = useState({ status, moved: false })
  if (last.status !== status) {
    setLast({ status, moved: true })
    setProblem("")
  }

  async function run(id: string, action: Action) {
    if (busy.current) return
    busy.current = true
    setRunning(id)
    setProblem("")
    try {
      await action()
    } catch (reason) {
      setProblem(readable(reason, t.actionFailed))
    } finally {
      busy.current = false
      setRunning("")
    }
  }

  const writing = status === "writing"
  const cut = status === "stopped" || status === "failed"
  const custom = children != null && children !== false
  const blank = !text.trim() && !custom
  const cutText = status === "stopped" ? t.stopped : person ? t.notSent : t.failed
  const buttons: [string, string, Action | undefined][] = [
    ["stop", t.stop, writing ? onStop : undefined],
    ["continue", t.resume, cut && !blank ? onContinue : undefined],
    ["retry", t.retry, !writing ? onRetry : undefined],
  ]
  // The way on from a stop or a failure gets an outline. After a complete answer nothing asks for attention.
  const main = writing ? "stop" : cut ? (onContinue && !blank ? "continue" : "retry") : blank ? "retry" : ""
  const copy = !writing && text.trim() && <CopyButton key="copy" text={text} words={t} />
  const outlined = buttons.some(([id, , action]) => action && id === main)
  const label = name ?? (person ? t.you : t.assistant)

  return (
    <article aria-label={label} aria-busy={writing} className={cn("w-full min-w-0 text-foreground", className)}>
      <p className="flex flex-wrap items-baseline gap-x-2 text-sm leading-5 [overflow-wrap:anywhere]">
        <bdi className="font-semibold">{label}</bdi>
        {time && <span className="text-muted-foreground tabular-nums">{time}</span>}
      </p>
      {editing && onEdit ? (
        <Edit text={text} words={t} onSend={onEdit} onClose={() => { setEditing(false); requestAnimationFrame(() => editButton.current?.focus()) }} />
      ) : (
        <>
          <div className="mt-1">
            {custom ? children : (blank
              ? <p className="text-base leading-7 text-muted-foreground">{writing ? t.starting : cut ? null : t.empty}{writing && <End up />}</p>
              : person ? <Question text={text} words={t} />
              : <div dir="auto" className="text-base leading-7 whitespace-pre-wrap [overflow-wrap:anywhere]">{text.trimEnd()}{!cut && <End up={writing} />}</div>)}
            {custom && writing && <End up />}
          </div>
          {cut && (
            <div className={cn("mt-2 border-t-2 border-dashed pt-2 text-sm leading-5 [overflow-wrap:anywhere]", status === "failed" ? "border-destructive" : "border-input")}>
              <p className={cn("font-medium", status === "failed" && "text-destructive")}>{cutText}</p>
              {status === "failed" && error && <p className="mt-0.5">{error}</p>}
            </div>
          )}
          <div
            ref={actions}
            tabIndex={-1}
            role="group"
            aria-label={label}
            onFocus={() => { inside.current = true }}
            onBlur={(event) => { if (event.relatedTarget) inside.current = false }}
            className={cn("mt-1.5 flex min-h-8 flex-wrap items-center gap-1 outline-none", outlined ? "mt-3" : "-ms-3")}
          >
            {!outlined && copy}
            {buttons.map(([id, word, action]) => action && (
              <Button key={id} size="sm" variant={id === main ? "secondary" : "ghost"} className="pointer-coarse:h-11" pending={running === id} onClick={() => run(id, action)}>{word}</Button>
            ))}
            {outlined && copy}
            {person && onEdit && !writing && <Button ref={editButton} variant="ghost" size="sm" className="pointer-coarse:h-11" onClick={() => setEditing(true)}>{t.edit}</Button>}
          </div>
          <p role="alert" className="mt-1 text-sm leading-5 text-destructive empty:hidden">{problem}</p>
        </>
      )}
      {/* Says that the answer began and how it ended. The words in between are not read out one by one. */}
      <p role="status" className="sr-only">
        {last.moved && !person ? (writing ? t.writing : cut ? <>{cutText} {status === "failed" && error}</> : t.ready) : last.moved && status === "failed" ? <>{cutText} {error}</> : ""}
      </p>
    </article>
  )
}

/** The key at the end of an answer. */
function End({ up = false }: { up?: boolean }) {
  return (
    <span
      aria-hidden
      data-end={up ? "writing" : "done"}
      className={cn(
        "ms-1.5 inline-block size-2.5 rounded-[3px] bg-primary align-baseline transition-[translate,box-shadow] duration-150 motion-reduce:transition-none",
        up
          ? "-translate-y-[3px] shadow-[0_4px_0_color-mix(in_oklab,var(--primary)_72%,black)] motion-safe:animate-pulse"
          : "shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_72%,black)]"
      )}
    />
  )
}

/** A pasted document must not push its answer off the screen. */
function Question({ text, words: t }: { text: string; words: typeof english }) {
  const [open, setOpen] = useState(false)
  const long = text.length > 500 || text.split("\n").length > 8
  return (
    <>
      <p dir="auto" className={cn("whitespace-pre-wrap [overflow-wrap:anywhere]", long ? "text-base leading-7" : "text-lg leading-7 font-medium tracking-[-0.01em]", long && !open && "line-clamp-5")}>{text.trim()}</p>
      {long && <Button variant="ghost" size="sm" className="-ms-3 mt-0.5 pointer-coarse:h-11" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? t.showLess : t.showAll}</Button>}
    </>
  )
}

function Edit({ text, words: t, onSend, onClose }: { text: string; words: typeof english; onSend: (text: string) => Promise<unknown> | void; onClose: () => void }) {
  const [value, setValue] = useState(text)
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState("")
  const busy = useRef(false)
  const field = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    const element = field.current
    element?.focus()
    element?.setSelectionRange(element.value.length, element.value.length)
  }, [])

  async function send() {
    if (busy.current) return
    if (!value.trim()) { field.current?.focus(); return }
    busy.current = true
    setSending(true)
    setProblem("")
    try {
      await onSend(value.trim())
      onClose()
    } catch (reason) {
      setProblem(readable(reason, t.actionFailed))
    } finally {
      busy.current = false
      setSending(false)
    }
  }
  return (
    <form className="mt-1.5" onSubmit={(event) => { event.preventDefault(); void send() }}>
      <Textarea
        ref={field}
        autoGrow
        rows={2}
        dir="auto"
        aria-label={t.editLabel}
        value={value}
        readOnly={sending}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) { event.preventDefault(); void send() }
          // Escape never throws away a changed text.
          if (event.key === "Escape" && value === text && !busy.current) { event.stopPropagation(); onClose() }
        }}
      />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button type="submit" size="sm" pending={sending} aria-disabled={!value.trim() || undefined} className="pointer-coarse:h-11 aria-disabled:opacity-60">{t.ask}</Button>
        <Button variant="ghost" size="sm" className="pointer-coarse:h-11" onClick={() => { if (!busy.current) onClose() }}>{t.cancel}</Button>
        <p className="min-w-0 text-sm leading-5 text-muted-foreground">{t.editHint}</p>
      </div>
      <p role="alert" className="mt-2 text-sm leading-5 text-destructive empty:hidden">{problem}</p>
    </form>
  )
}

function CopyButton({ text, words: t }: { text: string; words: typeof english }) {
  const [state, setState] = useState<"" | "copied" | "failed">("")
  useEffect(() => {
    if (state !== "copied") return
    const timer = setTimeout(() => setState(""), 2500)
    return () => clearTimeout(timer)
  }, [state])
  return (
    <>
      <Button variant="ghost" size="sm" className="pointer-coarse:h-11" onClick={() => void Promise.resolve().then(() => navigator.clipboard.writeText(text)).then(() => setState("copied"), () => setState("failed"))}>
        {state === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}
        {state === "copied" ? t.copied : t.copy}
      </Button>
      <span role="status" className="text-sm leading-5">{state === "copied" ? <span className="sr-only">{t.copied}</span> : state === "failed" && t.notCopied}</span>
    </>
  )
}
