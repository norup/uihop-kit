"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Plus, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const panel = "flex min-h-72 w-full min-w-0 flex-col items-center justify-center overflow-hidden rounded-xl bg-muted/60 px-5 pt-9 text-center text-foreground"
const heading = "max-w-full text-xl leading-7 font-semibold tracking-[-0.025em] text-balance [overflow-wrap:anywhere]"
const text = "mt-1 max-w-sm text-[0.9375rem] leading-6 text-balance text-muted-foreground"
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

export type EmptyStateAction = {
  label: string
  /** Makes it a link. */
  href?: string
  /** Return a promise and the key stays down until it settles. Handle its errors yourself. */
  onClick?: () => Promise<unknown> | void
}

export type EmptyStateProps = {
  /** What is not here yet, such as "No boats in the yard yet". */
  title: ReactNode
  /** What will be here, or who can add it. */
  description?: ReactNode
  /** The first step. It lies in the place of the first item. Leave it out for people who cannot add anything. */
  action?: EmptyStateAction
  /** Another way to begin, such as an import. It lies in the second place. */
  secondAction?: EmptyStateAction
  className?: string
}

/** A list before its first item. The first step lies where the first item will be. */
export function EmptyState({ title, description, action, secondAction, className }: EmptyStateProps) {
  return (
    <section className={cn(panel, className)}>
      <h2 className={heading}>{title}</h2>
      {description && <p className={text}>{description}</p>}
      <div className="mt-6 grid w-full max-w-sm gap-3">
        {action ? <Place first action={action} /> : <Slot />}
        {secondAction ? <Place action={secondAction} /> : <Slot />}
        {/* Runs out of the panel: the list goes on. */}
        <Slot className="h-9 rounded-b-none border-b-0" />
      </div>
    </section>
  )
}

function Slot({ className }: { className?: string }) {
  return <div aria-hidden className={cn("h-14 rounded-lg border border-dashed border-input/60", className)} />
}

function Place({ action, first = false }: { action: EmptyStateAction; first?: boolean }) {
  const [busy, setBusy] = useState(false)
  const running = useRef(false)

  async function press() {
    if (running.current) return
    running.current = true
    setBusy(true)
    try {
      await action.onClick?.()
    } finally {
      running.current = false
      setBusy(false)
    }
  }

  const look = cn(
    "flex min-h-14 min-w-0 items-center justify-center gap-2 rounded-lg px-4 py-2 text-[0.9375rem] leading-5 font-medium [overflow-wrap:anywhere] select-none",
    focus,
    first
      ? "border border-[color-mix(in_oklab,var(--primary)_72%,black)] bg-primary text-primary-foreground shadow-[0_5px_0_color-mix(in_oklab,var(--primary)_72%,black)] transition-[translate,box-shadow] duration-100 hover:brightness-[1.04] active:translate-y-[3px] active:shadow-[0_2px_0_color-mix(in_oklab,var(--primary)_72%,black)] aria-busy:translate-y-[3px] aria-busy:shadow-[0_2px_0_color-mix(in_oklab,var(--primary)_72%,black)] motion-reduce:transition-none"
      : "border border-dashed border-input text-foreground hover:border-solid hover:bg-background aria-busy:border-solid"
  )
  const inside = (
    <>
      {first && <Plus aria-hidden className="size-[18px] shrink-0 stroke-2" />}
      <span className="min-w-0">{action.label}</span>
      {busy && <span aria-hidden className="size-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-pulse" />}
    </>
  )
  if (action.href) return <a href={action.href} onClick={() => void action.onClick?.()} className={look}>{inside}</a>
  return <button type="button" aria-busy={busy} aria-disabled={busy} onClick={press} className={look}>{inside}</button>
}

const english = {
  /** The title. It gets the labels of the conditions. */
  title: (labels: string[]) => (labels.length > 1 ? "Nothing matches all of these" : `Nothing matches ${labels[0] ?? "this search"}`),
  hint: (count: number) => (count > 1 ? "Release one to see more." : "Release it to see everything."),
  /** Under a condition: how many results there are without it. */
  without: (found: number) => (found === 0 ? "Still nothing without it" : `${found} ${found === 1 ? "result" : "results"} without it`),
  /** Read by screen readers before the condition. */
  remove: "Remove",
  clear: "Release all",
}

export type NoResultsCondition = {
  id: string
  /** The search text or a filter, as the person knows it: “halyard”, Hall B. */
  label: string
  /** How many results there are when only this condition is removed. Leave it out when you do not know. */
  found?: number
}

export type NoResultsProps = {
  /** Everything that narrows the list now: the search text and each filter. */
  conditions: readonly NoResultsCondition[]
  onRemove: (id: string) => void
  onClear: () => void
  /** Another way out, such as a button that adds what was searched for. */
  children?: ReactNode
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

/** A search or filter that found nothing. Each condition is a key that is down. Releasing it widens the list. */
export function NoResults({ conditions, onRemove, onClear, children, messages, className }: NoResultsProps) {
  const t = { ...english, ...messages }
  const keys = useRef<HTMLUListElement>(null)
  const removed = useRef(-1)

  // The pressed key is gone and there is still nothing. Focus goes to its neighbour, not to the top of the page.
  useEffect(() => {
    if (removed.current < 0) return
    const left = keys.current?.querySelectorAll("button")
    left?.[Math.min(removed.current, left.length - 1)]?.focus()
    removed.current = -1
  }, [conditions])

  return (
    <section className={cn(panel, "pb-9", className)}>
      <div role="status" className="max-w-full">
        <h2 className={heading}>{t.title(conditions.map((c) => c.label))}</h2>
        <p className={cn(text, "mx-auto")}>{t.hint(conditions.length)}</p>
      </div>
      <ul ref={keys} className="mt-6 flex max-w-full flex-wrap justify-center gap-x-2 gap-y-3">
        {conditions.map((condition, index) => {
          // A key that would bring nothing back loses the colour, so nobody tries it first.
          const helps = condition.found !== 0
          return (
            <li key={condition.id} className="max-w-full min-w-0">
              <button
                type="button"
                onClick={() => { removed.current = index; onRemove(condition.id) }}
                className={cn(
                  "flex min-h-14 max-w-full translate-y-[3px] items-center gap-3 rounded-lg border py-2 ps-4 pe-3 text-start text-[0.9375rem] leading-5 transition-[translate,box-shadow] duration-100 hover:translate-y-0 motion-reduce:transition-none",
                  focus,
                  helps
                    ? "border-[color-mix(in_oklab,var(--primary)_72%,black)] bg-primary text-primary-foreground shadow-[0_2px_0_color-mix(in_oklab,var(--primary)_72%,black)] hover:shadow-[0_5px_0_color-mix(in_oklab,var(--primary)_72%,black)]"
                    : "border-input bg-background text-foreground shadow-[0_2px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] hover:shadow-[0_5px_0_color-mix(in_oklab,var(--input)_55%,var(--background))]"
                )}
              >
                <span className="grid min-w-0">
                  <span className="font-medium [overflow-wrap:anywhere]"><span className="sr-only">{t.remove} </span>{condition.label}</span>
                  {condition.found != null && <span className={cn("text-[0.8125rem] tabular-nums", helps ? "opacity-80" : "text-muted-foreground")}>{t.without(condition.found)}</span>}
                </span>
                <X aria-hidden className="size-4 shrink-0 stroke-[1.75]" />
              </button>
            </li>
          )
        })}
      </ul>
      {(conditions.length > 1 || children) && (
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {conditions.length > 1 && <Button variant="ghost" onClick={onClear}>{t.clear}</Button>}
          {children}
        </div>
      )}
    </section>
  )
}
