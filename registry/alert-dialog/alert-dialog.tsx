"use client"

import { useEffect, useId, useRef, useState, type ComponentProps, type FormEvent, type ReactElement, type ReactNode } from "react"
import { AlertDialog as Base } from "@base-ui/react/alert-dialog"
import { CircleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const english = {
  cancel: "Cancel",
  loses: "This will be gone for everyone",
  keeps: "This stays",
  type: (text: string) => `Type “${text}” to continue`,
  mismatch: (text: string) => `This does not match “${text}” yet.`,
  running: "Working. Keep this page open.",
  slow: "This takes longer than usual. Keep this page open.",
  failed: "That did not work. Please try again.",
}

export type AlertDialogProps = {
  /** Your button. Leave it out when you control `open`, for example from a menu item. */
  trigger?: ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Name the thing: "Delete Kestrel?" */
  title: ReactNode
  description?: ReactNode
  /** Exactly what is lost, one line each: "14 work orders". */
  loses?: readonly ReactNode[]
  /** What people may fear to lose, but do not. */
  keeps?: readonly ReactNode[]
  /** The person must type this before the action works. For the largest losses only. */
  confirmText?: string
  /** The result in words: "Delete boat", not "OK". */
  action: ReactNode
  /** Runs once. The dialog waits for the promise and closes when it is done. Throw an `Error` with a readable message. */
  onConfirm: () => unknown
  /** Where focus goes after closing. Needed when the element that opened it is deleted. */
  finalFocus?: ComponentProps<typeof Base.Popup>["finalFocus"]
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

/** Ignores capitals, extra spaces and the curly quotes and long dashes that phones insert. */
const same = (a: string, b: string) => {
  const plain = (text: string) => text.normalize("NFKC").replace(/[‘’‛`´]/g, "'").replace(/[“”„]/g, '"').replace(/[‐-―−]/g, "-").replace(/\s+/g, " ").trim().toLowerCase()
  return plain(a) === plain(b)
}

/** For something that cannot be undone. Says what is lost and stays open until the action has finished. */
export function AlertDialog({ trigger, open, onOpenChange, ...props }: AlertDialogProps) {
  const root = useRef<Base.Root.Actions>(null)
  const [running, setRunning] = useState(false)
  return (
    <Base.Root
      actionsRef={root}
      open={open}
      onOpenChange={(next, details) => {
        // Closing now would hide whether it worked.
        if (!next && running) details.cancel()
        else onOpenChange?.(next)
      }}
    >
      {trigger && <Base.Trigger render={trigger} />}
      <Base.Portal>
        <Base.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none dark:bg-black/60" />
        <Panel {...props} running={running} setRunning={setRunning} close={() => root.current?.close()} />
      </Base.Portal>
    </Base.Root>
  )
}

/** On phones the on-screen keyboard covers the page. The panel ends above it. */
function aboveKeyboard(viewport: HTMLDivElement | null) {
  const view = window.visualViewport
  if (!viewport || !view) return
  // `scale` keeps a page that was zoomed with two fingers from looking like a keyboard.
  const fit = () => viewport.style.setProperty("--keyboard", `${Math.max(0, Math.round(viewport.offsetHeight - view.height * view.scale - view.offsetTop))}px`)
  fit()
  view.addEventListener("resize", fit)
  view.addEventListener("scroll", fit)
  return () => {
    view.removeEventListener("resize", fit)
    view.removeEventListener("scroll", fit)
  }
}

type PanelProps = Omit<AlertDialogProps, "trigger" | "open" | "onOpenChange"> & { running: boolean; setRunning: (running: boolean) => void; close: () => void }

function Panel({ title, description, loses = [], keeps = [], confirmText, action, onConfirm, finalFocus, messages, className, running, setRunning, close }: PanelProps) {
  const t = { ...english, ...messages }
  const id = useId()
  const cancel = useRef<HTMLButtonElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const busy = useRef(false)
  const [typed, setTyped] = useState("")
  const [mismatch, setMismatch] = useState(false)
  const [error, setError] = useState("")
  const [slow, setSlow] = useState(false)
  const [done, setDone] = useState(false)
  const ready = confirmText === undefined || same(typed, confirmText)

  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => setSlow(true), 8000)
    const stay = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener("beforeunload", stay)
    return () => {
      clearTimeout(timer)
      setSlow(false)
      window.removeEventListener("beforeunload", stay)
    }
  }, [running])

  // Runs after the running state has gone, so that closing is allowed again.
  const closeLatest = useRef(close)
  useEffect(() => { closeLatest.current = close })
  useEffect(() => { if (done && !running) closeLatest.current() }, [done, running])

  async function confirm(event: FormEvent) {
    event.preventDefault()
    if (busy.current || done) return
    if (!ready) {
      setMismatch(true)
      input.current?.focus()
      return
    }
    busy.current = true
    setError("")
    try {
      const result = onConfirm()
      if (result instanceof Promise) {
        setRunning(true)
        await result
      }
      setDone(true)
    } catch (reason) {
      setError(reason instanceof Error && reason.message ? reason.message : t.failed)
    } finally {
      busy.current = false
      setRunning(false)
    }
  }

  return (
    <Base.Viewport ref={aboveKeyboard} className="fixed inset-0 z-50 flex items-end justify-center pt-10 pb-(--keyboard) sm:items-center sm:p-6 sm:pb-[calc(1.5rem+var(--keyboard,0px))]">
      <Base.Popup
        // Enter on a dialog that just appeared must not delete anything.
        initialFocus={(how) => (confirmText !== undefined && how !== "touch" ? input.current : cancel.current)}
        finalFocus={finalFocus}
        className={cn(
          "flex max-h-full min-h-0 w-full min-w-0 flex-col rounded-t-2xl border border-b-0 border-border bg-background text-foreground shadow-xl outline-none sm:max-w-md sm:rounded-2xl sm:border-b",
          "transition-[translate,scale,opacity] duration-150 ease-out motion-reduce:transition-none",
          "data-ending-style:translate-y-full data-starting-style:translate-y-full",
          "sm:data-ending-style:translate-y-0 sm:data-ending-style:scale-98 sm:data-ending-style:opacity-0 sm:data-starting-style:translate-y-0 sm:data-starting-style:scale-98 sm:data-starting-style:opacity-0",
          className
        )}
      >
        <form onSubmit={confirm} noValidate className="contents">
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-5 pb-5 text-sm leading-5 [overflow-wrap:anywhere] sm:px-6 sm:pt-6">
            <Base.Title className="text-xl leading-7 font-semibold tracking-[-0.025em] text-balance">{title}</Base.Title>
            {/* One description for screen readers, so the losses are read together with the title. */}
            <Base.Description render={<div />}>
              {description && <p className="mt-1.5 text-pretty text-muted-foreground">{description}</p>}
              {loses.length > 0 && (
                <>
                  <p className="mt-5 text-muted-foreground">{t.loses}</p>
                  <ul className="mt-1.5 divide-y divide-border border-y border-border">
                    {loses.map((item, index) => <li key={index} className="py-2.5 font-medium">{item}</li>)}
                  </ul>
                </>
              )}
              {keeps.length > 0 && (
                <>
                  <p className="mt-5 text-muted-foreground">{t.keeps}</p>
                  <ul className="mt-1 grid gap-1">
                    {keeps.map((item, index) => <li key={index}>{item}</li>)}
                  </ul>
                </>
              )}
            </Base.Description>
            {confirmText !== undefined && (
              <div className="mt-5">
                <label htmlFor={id} className="block font-medium">{t.type(confirmText)}</label>
                <input
                  ref={input}
                  id={id}
                  value={typed}
                  onChange={(event) => { setTyped(event.currentTarget.value); setMismatch(false) }}
                  readOnly={running}
                  aria-invalid={mismatch || undefined}
                  aria-describedby={mismatch ? `${id}-mismatch` : undefined}
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="done"
                  className="mt-2 h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-base outline-none hover:border-foreground/60 focus:border-ring focus:ring-1 focus:ring-ring aria-invalid:border-destructive read-only:bg-muted sm:text-sm"
                />
                <p id={`${id}-mismatch`} aria-live="polite" className={cn("text-destructive", mismatch && "mt-1.5")}>{mismatch && t.mismatch(confirmText)}</p>
              </div>
            )}
            <p role="alert" className={cn("flex gap-2 text-destructive", error && "mt-5")}>
              {error && <><CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 stroke-[1.75]" /><span className="min-w-0">{error}</span></>}
            </p>
          </div>
          <div className="shrink-0 border-t border-border px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6">
            <p role="status" className={cn("text-sm leading-5 text-muted-foreground", running && "mb-3")}>{running && (slow ? t.slow : t.running)}</p>
            <div className="flex flex-wrap items-start justify-end gap-2 *:h-auto *:min-h-10 *:max-w-full *:shrink *:grow *:py-2 *:whitespace-normal sm:*:grow-0">
              <Base.Close render={<Button ref={cancel} variant="secondary" aria-disabled={running || undefined} className="aria-disabled:opacity-50" />}>{t.cancel}</Base.Close>
              <Button
                type="submit"
                variant="destructive"
                pending={running}
                aria-disabled={!ready || undefined}
                className={cn(
                  "mb-[3px] shadow-[0_3px_0_color-mix(in_oklab,var(--destructive)_72%,black)] not-aria-disabled:active:translate-y-[2px] not-aria-disabled:active:shadow-[0_1px_0_color-mix(in_oklab,var(--destructive)_72%,black)]",
                  // It stays down while it works.
                  running && "translate-y-[2px] shadow-[0_1px_0_color-mix(in_oklab,var(--destructive)_72%,black)]",
                  // Until the text matches, the key has no height and cannot be pressed. Then it rises.
                  !ready && "translate-y-[3px] bg-transparent text-muted-foreground shadow-none outline-1 -outline-offset-1 outline-input outline-dashed hover:bg-transparent"
                )}
              >
                {action}
              </Button>
            </div>
          </div>
        </form>
      </Base.Popup>
    </Base.Viewport>
  )
}
