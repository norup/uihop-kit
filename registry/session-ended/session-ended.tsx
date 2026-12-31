"use client"

import { useRef, useState, type FormEvent, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogBody, DialogContent } from "@/components/ui/dialog"
import { Field } from "@/components/ui/field"
import { PasswordInput } from "@/components/ui/password-input"

const english = {
  title: "You were signed out",
  kept: "Your work is still on this page. Sign in and go on where you stopped.",
  nothing: "Sign in to go on from this page.",
  password: (account: string) => `Password for ${account}`,
  missing: "Type your password.",
  signIn: "Sign in",
  signInWith: (provider: string) => `Sign in with ${provider}`,
  later: "Not now",
  failed: "This did not work. Try again.",
}

export type SessionEndedProps = {
  open: boolean
  /** The person put it away, for example to read or copy something. Open it again at the next refused request. */
  onClose: () => void
  /** The email or name they were signed in with. */
  account: string
  /** What is not saved yet. Shows its last words. Leave it out when nothing waits, or when the text is private. */
  kept?: { label: string; text: string }
  /** The name of an outside sign-in. It takes the place of the password field. */
  provider?: string
  /** Signs in again without leaving the page. Throw an Error with a readable message when it did not work. */
  onSignIn: (password: string) => Promise<unknown> | void
  /** Another way in, such as a link for a forgotten password. Open it in a new tab. */
  children?: ReactNode
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
}

const tail = (text: string) => {
  const all = text.trim()
  if (all.length <= 110) return all
  const end = all.slice(-110)
  return `… ${end.slice(end.search(/\s/) + 1)}`
}

/** Sign in again on top of the page. The person sees their own last words, with the cursor still behind them. */
export function SessionEnded({ open, onClose, account, kept, provider, onSignIn, children, messages }: SessionEndedProps) {
  const t = { ...english, ...messages }
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const busy = useRef(false)
  const popup = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy.current) return
    const password = field.current?.value ?? ""
    if (!provider && !password) {
      setError(t.missing)
      field.current?.focus()
      return
    }
    busy.current = true
    setPending(true)
    setError("")
    try {
      await onSignIn(password)
    } catch (reason) {
      setError((reason instanceof Error && reason.message) || t.failed)
      field.current?.select()
    } finally {
      busy.current = false
      setPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next && !busy.current) { setError(""); onClose() } }}>
      {/* This can appear in the middle of a sentence. The focus goes to the panel, so the next letters do not land in the password field. */}
      <DialogContent ref={popup} initialFocus={popup} size="sm" title={t.title} description={kept ? t.kept : t.nothing} closeLabel={t.later}>
        <DialogBody>
          {kept && (
            <figure className="mb-5 rounded-lg border border-border bg-muted/60 px-4 py-3">
              <figcaption className="text-[0.8125rem] leading-5 text-muted-foreground [overflow-wrap:anywhere]">{kept.label}</figcaption>
              <blockquote dir="auto" className="mt-1 text-base leading-7 [overflow-wrap:anywhere]">
                {tail(kept.text)}
                <span aria-hidden className="ms-0.5 inline-block h-[1.3em] w-[3px] rounded-full bg-primary align-text-bottom outline outline-foreground/30" />
              </blockquote>
            </figure>
          )}
          <form noValidate onSubmit={submit}>
            {provider ? (
              <p role="alert" className="mb-3 text-sm leading-5 text-destructive empty:hidden">{error}</p>
            ) : (
              <Field className="mb-4" label={<span className="[overflow-wrap:anywhere]">{t.password(account)}</span>} error={error || undefined}>
                {/* Password managers need to know whose password this is. */}
                <input hidden readOnly type="text" autoComplete="username" value={account} />
                <PasswordInput ref={field} autoComplete="current-password" readOnly={pending} onChange={() => error && setError("")} />
              </Field>
            )}
            <Button type="submit" pending={pending} className="h-auto min-h-10 w-full shrink py-2 whitespace-normal">{provider ? t.signInWith(provider) : t.signIn}</Button>
          </form>
          {children && <div className="mt-4 text-center">{children}</div>}
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}
