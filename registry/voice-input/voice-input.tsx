"use client"

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react"
import { Mic, Square } from "lucide-react"

import { Field } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

const english = {
  start: "Dictate",
  stop: "Stop",
  asking: "Waiting for the microphone",
  on: "The microphone is on",
  off: "The microphone is off",
  blocked: "The microphone is blocked. Allow it for this site in the browser, or type here.",
  silence: "Nothing was heard. Check the microphone, or type here.",
  failed: "Dictation stopped working. Your text is still here.",
}

/** The part of the browser's SpeechRecognition that is used here. */
export type Recognizer = {
  lang: string
  continuous: boolean
  interimResults: boolean
  onstart: (() => void) | null
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

export type VoiceInputProps = {
  label: ReactNode
  /** Good place to say that the browser may send the sound to its maker. */
  hint?: ReactNode
  error?: ReactNode
  name?: string
  /** The text when you control it. */
  value?: string
  defaultValue?: string
  /** Called for typed and for spoken text. */
  onValueChange?: (text: string) => void
  /** Language of the speech, such as "nb-NO". The default is the language of the browser. */
  lang?: string
  /** Another recognizer, for example in a test. `null` turns dictation off. The default is the browser's own. */
  recognizer?: (new () => Recognizer) | null
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

const browserRecognizer = () => {
  const w = window as unknown as Record<string, (new () => Recognizer) | undefined>
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}
const never = () => () => {}

/** Puts the pieces together. Some phones repeat everything said so far in each new piece. */
function spoken(results: ArrayLike<ArrayLike<{ transcript: string }>>) {
  return Array.from(results, (result) => (result[0]?.transcript ?? "").trim()).reduce(
    (all, piece) => (piece.toLowerCase().startsWith(all.toLowerCase()) ? piece : `${all} ${piece}`), "")
}

/** A text field that can also listen. While the key is down, the microphone is on. */
export function VoiceInput({ label, hint, error, name, value, defaultValue = "", onValueChange, lang, recognizer, messages, className }: VoiceInputProps) {
  const t = { ...english, ...messages }
  const [own, setOwn] = useState(defaultValue)
  const text = value ?? own
  const [phase, setPhase] = useState<"off" | "asking" | "on">("off")
  const [note, setNote] = useState("")
  const [problem, setProblem] = useState("")
  const session = useRef<Recognizer | null>(null)
  // Where the person was in the text. Without a place, words go to the end.
  const caret = useRef<[number, number] | null>(null)
  const change = useRef((_: string) => {})
  useEffect(() => { change.current = (next) => { setOwn(next); onValueChange?.(next) } })

  const found = useSyncExternalStore(never, browserRecognizer, () => undefined)
  const Listener = recognizer === undefined ? found : recognizer

  function drop() {
    const old = session.current
    session.current = null
    old?.abort()
  }
  /** The microphone closes now. The last words that were already said may still arrive. */
  function stop() {
    session.current?.stop()
    setPhase("off")
    setNote(t.off)
  }

  function start() {
    if (!Listener) return
    drop()
    const [from, to] = caret.current ?? [text.length, text.length]
    const before = text.slice(0, from), after = text.slice(to)
    let heard = "", failed = false
    const it = new Listener()
    const mine = (act: () => void) => () => { if (session.current === it) act() }
    it.continuous = it.interimResults = true
    it.lang = lang ?? navigator.language
    it.onstart = mine(() => { setPhase("on"); setNote(t.on) })
    it.onresult = (event) => mine(() => {
      heard = spoken(event.results)
      const head = before + (before && heard && !/\s$/.test(before) ? " " : "") + heard
      caret.current = [head.length, head.length]
      change.current(head + (after && !/^[\s.,;:!?]/.test(after) ? " " : "") + after)
    })()
    it.onerror = (event) => mine(() => {
      if (event.error === "aborted") return
      failed = true
      setProblem(/not-allowed|audio-capture/.test(event.error) ? t.blocked : event.error === "no-speech" ? t.silence : t.failed)
    })()
    it.onend = mine(() => {
      session.current = null
      setPhase("off")
      setNote(failed || !heard ? "" : t.off)
      if (!failed && !heard) setProblem(t.silence)
    })
    session.current = it
    setPhase("asking")
    setNote(t.asking)
    setProblem("")
    try {
      it.start()
    } catch {
      session.current = null
      setPhase("off")
      setNote("")
      setProblem(t.failed)
    }
  }

  // Nobody can see the sign in a hidden tab, so the microphone does not stay on there.
  const latest = useRef(stop)
  useEffect(() => { latest.current = stop })
  useEffect(() => {
    const hide = () => { if (document.hidden && session.current) latest.current() }
    document.addEventListener("visibilitychange", hide)
    return () => { document.removeEventListener("visibilitychange", hide); drop() }
  }, [])

  const on = phase === "on"
  return (
    <div className={cn("w-full min-w-0 text-foreground", className)}>
      <Field label={label} hint={hint} error={error}>
        <Textarea
          autoGrow
          name={name}
          value={text}
          onBlur={(event) => { caret.current = [event.currentTarget.selectionStart, event.currentTarget.selectionEnd] }}
          onChange={(event) => {
            // Typing takes over, so the two never write at the same time.
            if (session.current) { drop(); setPhase("off"); setNote(t.off) }
            setProblem("")
            change.current(event.currentTarget.value)
          }}
          className={cn(on && "border-primary ring-2 ring-primary hover:border-primary focus:border-primary focus:ring-2 focus:ring-primary")}
        />
      </Field>
      {Listener !== null && (
        <div className="mt-3 flex min-h-12 flex-wrap items-center gap-x-3 gap-y-2">
          <button
            type="button"
            onClick={() => (phase === "off" ? start() : stop())}
            className={cn(
              "inline-flex h-11 touch-manipulation items-center gap-2 rounded-lg border px-4 text-sm font-medium outline-none select-none transition-[translate,box-shadow] duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none [&_svg]:size-4 [&_svg]:stroke-[1.75]",
              phase === "off"
                ? "border-input bg-background shadow-[0_4px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] hover:border-foreground/60 active:translate-y-[3px] active:shadow-[0_1px_0_color-mix(in_oklab,var(--input)_55%,var(--background))]"
                : "translate-y-[3px] border-[color-mix(in_oklab,var(--primary)_72%,black)] bg-primary text-primary-foreground shadow-[0_1px_0_color-mix(in_oklab,var(--primary)_72%,black)]"
            )}
          >
            {phase === "off" ? <Mic aria-hidden /> : <Square aria-hidden className="fill-current" />}
            {phase === "off" ? t.start : t.stop}
          </button>
          <p role="status" className={cn("min-w-0 flex-[1_1_9rem] text-sm leading-5", problem ? "text-destructive" : on ? "font-medium" : "text-muted-foreground")}>{problem || note}</p>
        </div>
      )}
    </div>
  )
}
