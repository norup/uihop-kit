"use client"

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react"

import { Button, buttonStyles } from "@/components/ui/button"
import { CodeInput } from "@/components/ui/code-input"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** Connect these to your server. Throw an Error with a message people can read. */
export type SignInApi = {
  /** Sends a six-digit code. Answer the same way for new and known addresses. */
  sendCode(email: string): Promise<void>
  /** Starts the session, or throws when the code is wrong or too old. */
  verifyCode(email: string, code: string): Promise<void>
}
export type SignInProps = {
  api: SignInApi
  /** Called when the session has started. Usually goes to the next page. */
  onDone: () => void
  title?: string
  description?: ReactNode
  /** Links that start another way to sign in, such as GitHub. */
  providers?: { label: string; href: string; icon?: ReactNode }[]
  /** An error from another way to sign in, shown when the page opens. */
  error?: string
  /** Terms and privacy links. */
  footer?: ReactNode
  className?: string
}

const WAIT = 60
const readable = (e: unknown) => (e instanceof Error && e.message ? e.message : "Something went wrong. Try again.")
const looksLikeEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)

/** One form for new and returning people: an email address, then a code. No password to forget. */
export function SignIn({ api, onDone, title = "Sign in", description = "New here? The same form creates your account.", providers = [], error: first = "", footer, className }: SignInProps) {
  const [step, setStep] = useState<"email" | "code" | "done">("email")
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [error, setError] = useState(first)
  const [notice, setNotice] = useState("")
  const [busy, setBusy] = useState<"send" | "verify" | null>(null)
  const [wait, setWait] = useState(0)
  /** When a new code may be asked for. Timers sleep while the person is in the mail app, the clock does not. */
  const free = useRef(0)
  const emailInput = useRef<HTMLInputElement>(null)
  const codeInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!wait) return
    const timer = setTimeout(() => setWait(Math.min(wait - 1, Math.max(Math.ceil((free.current - Date.now()) / 1000), 0))), 1000)
    return () => clearTimeout(timer)
  }, [wait])

  async function send(again = false) {
    if (busy) return
    const to = email.trim()
    if (!looksLikeEmail(to)) {
      setError("Enter an email address, such as you@company.com.")
      emailInput.current?.focus()
      return
    }
    setBusy("send")
    setError("")
    setNotice("")
    try {
      await api.sendCode(to)
      setEmail(to)
      setCode("")
      setStep("code")
      free.current = Date.now() + WAIT * 1000
      setWait(WAIT)
      if (again) setNotice("A new code is on its way. Use the latest one.")
    } catch (e) {
      setError(readable(e))
    } finally {
      setBusy(null)
    }
  }
  async function verify(typed: string) {
    if (busy || typed.length < 6) return
    setBusy("verify")
    setError("")
    setNotice("")
    try {
      await api.verifyCode(email, typed)
      setStep("done")
      onDone()
    } catch (e) {
      setError(readable(e))
      setCode("")
    } finally {
      setBusy(null)
    }
  }
  // The input is disabled while the code is checked, so focus must come back after a wrong one.
  useEffect(() => {
    if (step === "code" && !busy) codeInput.current?.focus()
  }, [step, busy])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (step === "email") void send()
    else void verify(code)
  }
  const link = "rounded-sm font-medium text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring aria-disabled:font-normal aria-disabled:text-muted-foreground aria-disabled:no-underline"

  return (
    <section className={cn("w-full max-w-sm text-foreground", className)}>
      {step === "email" ? (
        <>
          <h1 className="text-3xl font-semibold tracking-[-0.035em]">{title}</h1>
          <p className="mt-2 text-[15px] leading-6 text-muted-foreground">{description}</p>
          <form onSubmit={submit} noValidate className="mt-7">
            <Field label="Email" error={error}>
              <Input ref={emailInput} type="email" name="email" autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false} placeholder="you@company.com" value={email} onChange={(e) => { setEmail(e.target.value); setError("") }} />
            </Field>
            <Button type="submit" pending={busy === "send"} className="mt-4 h-11 w-full">Email me a code</Button>
          </form>
          {providers.length > 0 && (
            <div className="mt-5 border-t border-border pt-5">
              {providers.map((p) => <a key={p.href} href={p.href} className={buttonStyles({ variant: "secondary", className: "h-11 w-full not-first:mt-2" })}>{p.icon}{p.label}</a>)}
            </div>
          )}
          {footer && <p className="mt-6 text-sm leading-relaxed text-muted-foreground">{footer}</p>}
        </>
      ) : (
        <>
          <h1 className="text-3xl font-semibold tracking-[-0.035em]">{step === "done" ? "You are in" : "Check your email"}</h1>
          <p className="mt-2 text-[15px] leading-6 text-muted-foreground">
            We sent a six-digit code to <span className="font-medium break-all text-foreground">{email}</span>.{" "}
            {step === "code" && <button type="button" disabled={!!busy} onClick={() => { setStep("email"); setError(""); setNotice(""); requestAnimationFrame(() => emailInput.current?.focus()) }} className={link}>Change</button>}
          </p>
          <form onSubmit={submit} className="mt-7">
            <CodeInput ref={codeInput} name="code" value={code} onValueChange={(v) => { setCode(v); if (v) setError("") }} onComplete={verify} disabled={busy === "verify" || step === "done"} aria-invalid={error ? true : undefined} aria-describedby="sign-in-status" />
            <div id="sign-in-status" role="status" className="mt-4 min-h-12 text-[15px] leading-6">
              {error ? <p className="text-destructive">{error}</p> : <p className="text-muted-foreground">{step === "done" ? "Opening your account." : busy === "verify" ? "Checking the code." : notice || "Nothing after a minute? Look in spam."}</p>}
            </div>
            <Button type="submit" pending={busy === "verify" || step === "done"} aria-disabled={code.length < 6 || undefined} className={cn("mt-2 h-11 w-full", code.length < 6 && !busy && step !== "done" && "opacity-50")}>Continue</Button>
          </form>
          {step === "code" && (
            <p className="mt-5 text-sm text-muted-foreground">
              <button type="button" aria-disabled={wait > 0 || !!busy} onClick={() => { if (!wait) void send(true) }} className={cn(link, "tabular-nums")}>{wait > 0 ? `Send again in ${wait}s` : "Send a new code"}</button>
            </p>
          )}
        </>
      )}
    </section>
  )
}
