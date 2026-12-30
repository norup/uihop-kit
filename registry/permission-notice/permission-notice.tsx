"use client"

import { useRef, useState, type ReactNode } from "react"
import { Bell, Check } from "lucide-react"

import { Field } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

const english = {
  ask: "Ask",
  asked: "Asked",
  /** Under the name, right after the request was sent. */
  justNow: "Just now",
  reason: "Why you need it (optional)",
  failed: "This was not sent. Try again.",
}

export type PermissionHelper = {
  id: string
  name: string
  /** Their role, or why they can help: "Owner", "Runs the yard office". */
  detail?: string
  /** When they were asked on an earlier visit: "On Tuesday". The key is down then. */
  asked?: string
}

export type PermissionNoticeProps = {
  /** What is closed, such as "Invoices are for the office". Not a mistake of the person. */
  title: ReactNode
  /** Why, in one sentence. */
  description?: ReactNode
  /** The people who can open it. Without them there is only the explanation and your way out. */
  helpers?: readonly PermissionHelper[]
  /** Sends the request. Throw an Error with a readable message when it did not work. */
  onAsk?: (helper: PermissionHelper, reason: string) => Promise<unknown> | void
  /** Asks for a few words for the helper. */
  withReason?: boolean
  /** Another way on, such as a link back. */
  children?: ReactNode
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

/** A closed door with its name plate: who can open it, and a bell for each of them. A bell that was rung stays down. */
export function PermissionNotice({ title, description, helpers = [], onAsk, withReason = true, children, messages, className }: PermissionNoticeProps) {
  const t = { ...english, ...messages }
  const [reason, setReason] = useState("")
  const [sending, setSending] = useState<string[]>([])
  const [sent, setSent] = useState<string[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const busy = useRef(new Set<string>())
  const waiting = helpers.some((helper) => !helper.asked && !sent.includes(helper.id))

  async function ask(helper: PermissionHelper) {
    if (busy.current.has(helper.id) || helper.asked || sent.includes(helper.id)) return
    busy.current.add(helper.id)
    setSending((all) => [...all, helper.id])
    setErrors((all) => ({ ...all, [helper.id]: "" }))
    try {
      await onAsk?.(helper, reason.trim())
      setSent((all) => [...all, helper.id])
    } catch (error) {
      setErrors((all) => ({ ...all, [helper.id]: (error instanceof Error && error.message) || t.failed }))
    } finally {
      busy.current.delete(helper.id)
      setSending((all) => all.filter((id) => id !== helper.id))
    }
  }

  return (
    <section className={cn("w-full min-w-0 rounded-xl bg-muted/60 p-[20px] text-foreground sm:p-6", className)}>
      <h2 className="text-xl leading-7 font-semibold tracking-[-0.025em] text-balance [overflow-wrap:anywhere]">{title}</h2>
      {description && <p className="mt-1 text-[0.9375rem] leading-6 text-pretty text-muted-foreground">{description}</p>}
      {helpers.length > 0 && onAsk && withReason && (waiting || sent.length > 0) && (
        <Field className="mt-5" label={t.reason}>
          {/* After the last request it stays, so people see what they sent and nothing jumps. */}
          <Textarea readOnly={!waiting} rows={2} autoGrow maxLength={500} value={reason} onChange={(event) => setReason(event.target.value)} />
        </Field>
      )}
      {helpers.length > 0 && (
        <ul className="mt-5 grid grid-cols-1 divide-y divide-background/15 rounded-xl bg-foreground px-[16px] text-background">
          {helpers.map((helper) => {
            const rung = !!helper.asked || sent.includes(helper.id)
            const pending = sending.includes(helper.id)
            const error = errors[helper.id]
            return (
              <li key={helper.id} className="py-3">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <div className="min-w-0 flex-[1_1_5rem] [overflow-wrap:anywhere]">
                    <p className="text-base leading-6 font-semibold">{helper.name}</p>
                    {(helper.detail || rung) && <p className="text-sm leading-5 text-background/80">{rung ? (helper.asked ?? t.justNow) : helper.detail}</p>}
                  </div>
                  {onAsk && (
                    <button
                      type="button"
                      aria-label={`${rung ? t.asked : t.ask}: ${helper.name}`}
                      aria-busy={pending}
                      aria-disabled={pending || rung}
                      onClick={() => ask(helper)}
                      className={cn(
                        "relative mb-[5px] inline-flex min-h-11 max-w-full min-w-[min(5.5rem,100%)] shrink-0 items-center justify-center gap-2 rounded-lg px-3.5 text-[0.9375rem] font-medium transition-[translate,box-shadow,background-color] duration-100 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background motion-reduce:transition-none",
                        rung || pending ? "translate-y-[4px]" : "active:translate-y-[3px]",
                        rung
                          ? "bg-primary text-primary-foreground shadow-[0_1px_0_color-mix(in_oklab,var(--primary)_72%,black)] outline outline-background/35"
                          : "bg-background text-foreground shadow-[0_5px_0_color-mix(in_oklab,var(--background)_55%,var(--foreground))]",
                        pending && "shadow-[0_1px_0_color-mix(in_oklab,var(--background)_55%,var(--foreground))]",
                        !rung && !pending && "active:shadow-[0_2px_0_color-mix(in_oklab,var(--background)_55%,var(--foreground))]"
                      )}
                    >
                      <span className={cn("inline-flex items-center gap-2", pending && "opacity-0")}>
                        {rung ? <Check aria-hidden className="size-4 stroke-2" /> : <Bell aria-hidden className="size-4 stroke-[1.75]" />}
                        {rung ? t.asked : t.ask}
                      </span>
                      {pending && <span aria-hidden className="absolute size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-pulse" />}
                    </button>
                  )}
                </div>
                <p role="status" className="text-sm leading-5 font-medium">
                  {error && <span className="block pt-1">{error}</span>}
                  {sent.includes(helper.id) && <span className="sr-only">{t.asked}: {helper.name}</span>}
                </p>
              </li>
            )
          })}
        </ul>
      )}
      {children && <div className="mt-5 flex flex-wrap gap-2">{children}</div>}
    </section>
  )
}
