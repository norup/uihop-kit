"use client"

import { useRef, useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"

const english = {
  stopped: "Stopped",
  works: "Works",
  failed: "This did not work. Nothing was changed.",
}

export type LimitOption = {
  id: string
  /** What it does: "Add 5 places". */
  label: string
  /** What it costs or changes: "€9 more each month". Say it here, before the click. */
  detail?: string
  /** Makes it a link. */
  href?: string
  /** Return a promise and the key stays down until it settles. Throw an Error with a readable message when it did not work. */
  onChoose?: () => Promise<unknown> | void
}

export type LimitNoticeProps = {
  /** What is full, with the number: "All 8 boat places are used". */
  title: ReactNode
  /** What happened to the last action, or when the limit starts again. */
  description?: ReactNode
  /** What does not work now. Short names. */
  stopped: readonly string[]
  /** What goes on as before. Short names. */
  works: readonly string[]
  /** The ways on, the one that helps most first. Leave out what this person may not do. */
  options?: readonly LimitOption[]
  /** For example who can raise the limit, when this person cannot. */
  children?: ReactNode
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

/** A fuse box: one switch fell, the others are still up. So people see that not everything stopped. */
export function LimitNotice({ title, description, stopped, works, options = [], children, messages, className }: LimitNoticeProps) {
  const t = { ...english, ...messages }
  const [running, setRunning] = useState("")
  const [error, setError] = useState("")
  const busy = useRef(false)

  async function choose(option: LimitOption) {
    if (busy.current) return
    busy.current = true
    setRunning(option.id)
    setError("")
    try {
      await option.onChoose?.()
    } catch (reason) {
      setError((reason instanceof Error && reason.message) || t.failed)
    } finally {
      busy.current = false
      setRunning("")
    }
  }

  const parts = [...stopped.map((name) => ({ name, on: false })), ...works.map((name) => ({ name, on: true }))]
  return (
    <section className={cn("w-full min-w-0 rounded-xl bg-muted/60 p-5 text-foreground sm:p-6", className)}>
      <div role="status">
        <h2 className="text-xl leading-7 font-semibold tracking-[-0.025em] text-balance [overflow-wrap:anywhere]">{title}</h2>
        {description && <p className="mt-1 text-[0.9375rem] leading-6 text-pretty text-muted-foreground">{description}</p>}
      </div>
      <ul className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(min(5rem,100%),1fr))] gap-x-3 gap-y-5 rounded-xl bg-foreground px-4 py-5 text-background">
        {parts.map(({ name, on }) => (
          <li key={name} className="flex min-w-0 flex-col items-center text-center">
            <span aria-hidden className="relative h-14 w-9 rounded-md bg-background/15 outline outline-background/25">
              <span
                className={cn(
                  "absolute inset-x-1 top-1 h-6 rounded-sm transition-[translate] duration-200 motion-reduce:transition-none",
                  on
                    ? "bg-primary shadow-[0_3px_0_color-mix(in_oklab,var(--primary)_72%,black)]"
                    : cn("bg-background shadow-[0_-3px_0_color-mix(in_oklab,var(--background)_55%,var(--foreground))]", running ? "translate-y-3" : "translate-y-6")
                )}
              />
            </span>
            <span className="mt-3 max-w-full text-sm leading-5 font-semibold [overflow-wrap:anywhere]">{name}</span>
            <span className="text-[0.8125rem] leading-5 text-background/80">{on ? t.works : t.stopped}</span>
          </li>
        ))}
      </ul>
      {options.length > 0 && (
        <ul className="mt-5 grid gap-3">
          {options.map((option, index) => {
            const pending = running === option.id
            const look = cn(
              "flex min-h-14 w-full min-w-0 items-center gap-4 rounded-lg border px-4 py-2.5 text-start text-[0.9375rem] leading-5 transition-[translate,box-shadow] duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
              "shadow-[0_var(--up)_0_var(--side)] [--up:4px] active:translate-y-[3px] active:[--up:1px] aria-busy:translate-y-[3px] aria-busy:[--up:1px]",
              index === 0
                ? "border-(--side) bg-primary text-primary-foreground [--side:color-mix(in_oklab,var(--primary)_72%,black)] hover:brightness-[1.04]"
                : "border-input bg-background [--side:color-mix(in_oklab,var(--input)_55%,var(--background))] hover:border-foreground/60"
            )
            const inside = (
              <>
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                  <span className="block font-medium">{option.label}</span>
                  {option.detail && <span className="mt-0.5 block text-sm">{option.detail}</span>}
                </span>
                {pending && <span aria-hidden className="size-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-pulse" />}
              </>
            )
            return (
              <li key={option.id} className="min-w-0">
                {option.href
                  ? <a href={option.href} className={look}>{inside}</a>
                  : <button type="button" aria-busy={pending} aria-disabled={!!running} onClick={() => choose(option)} className={look}>{inside}</button>}
              </li>
            )
          })}
        </ul>
      )}
      <p role="alert" className="mt-4 text-sm leading-5 text-destructive empty:hidden">{error}</p>
      {children && <div className="mt-4 text-[0.9375rem] leading-6 [overflow-wrap:anywhere]">{children}</div>}
    </section>
  )
}
