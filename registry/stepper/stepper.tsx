"use client"

import { useId, useState, type ComponentProps, type ReactElement, type ReactNode } from "react"
import { Check, ChevronDown, CircleAlert, Minus } from "lucide-react"

import { cn } from "@/lib/utils"

const english = {
  label: "Progress",
  position: (now: number, all: number) => `Step ${now} of ${all}`,
  next: (step: string) => `Next: ${step}`,
  last: "Last step",
  all: "All steps",
  done: "Done",
  error: "Needs a fix",
  skipped: "Skipped",
  optional: "Optional",
}

export type Step = {
  id: string
  label: string
  /** `todo` is the default and cannot be pressed. `open` was reached before, so the person can come back to it. */
  status?: "todo" | "open" | "done" | "error" | "skipped"
  /** What is wrong in a few words, such as "Phone is missing". */
  problem?: string
  optional?: boolean
  /** If each step has its own address. Use it with `renderLink`. */
  href?: string
}

/** Everything your link needs. `<Link {...props} />` is enough. */
export type StepLinkProps = ComponentProps<"a"> & { href: string }

export type StepperProps = Omit<ComponentProps<"nav">, "children"> & {
  steps: readonly Step[]
  /** The id of the step on the screen. */
  current: string
  /** Goes to any step that is not `todo`. Without it, and without `href`, steps only show progress. */
  onStepChange?: (id: string) => void
  /** Use your router link: `(props) => <Link {...props} />`. */
  renderLink?: (props: StepLinkProps) => ReactElement
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
}

// Height has a meaning: a raised key can be pressed, the key that is down is where you are, a flat one is not open yet.
const looks = {
  raised:
    "border-input bg-background text-foreground shadow-[0_5px_0_color-mix(in_oklab,var(--input)_55%,var(--background))]",
  down: "translate-y-[4px] border-[color-mix(in_oklab,var(--primary)_72%,black)] bg-primary text-primary-foreground shadow-[0_1px_0_color-mix(in_oklab,var(--primary)_72%,black)]",
  still: "translate-y-[5px] border-border bg-background text-foreground",
  flat: "translate-y-[5px] border-dashed border-input text-muted-foreground",
}
const press =
  "outline-none hover:border-foreground/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:translate-y-[3px] active:shadow-[0_2px_0_color-mix(in_oklab,var(--input)_55%,var(--background))]"

// More steps need more room before they fit in one row.
const fits = {
  few: { wide: "@md:grid", compact: "@md:hidden" },
  some: { wide: "@2xl:grid", compact: "@2xl:hidden" },
  many: { wide: "@5xl:grid", compact: "@5xl:hidden" },
}

/** Where a person is in a task with several steps, what needs a fix, and the way back. Compact where there is little room. */
export function Stepper({ steps, current, onStepChange, renderLink = (props) => <a {...props} />, messages, className, ...props }: StepperProps) {
  const t = { ...english, ...messages }
  const id = useId()
  const [open, setOpen] = useState(false)
  const now = steps.findIndex((step) => step.id === current)
  const step = steps[now]
  const next = steps[now + 1]
  // A long word would break in the middle of a narrow key.
  const long = steps.some((one) => one.label.split(/\s+/).some((word) => word.length > 14))
  const fit = fits[long || steps.length > 6 ? "many" : steps.length > 4 ? "some" : "few"]
  const wrong = steps.filter((one) => one.status === "error" && one.id !== current)

  const view = (one: Step) => {
    const here = one.id === current
    const can = !here && Boolean(one.status && one.status !== "todo") && Boolean(onStepChange || one.href)
    const bad = one.status === "error"
    return {
      here,
      can,
      bad,
      look: here ? looks.down : can ? looks.raised : one.status && one.status !== "todo" ? looks.still : looks.flat,
      mark: bad ? <CircleAlert aria-hidden /> : here ? null : one.status === "done" ? <Check aria-hidden /> : one.status === "skipped" ? <Minus aria-hidden /> : null,
      // "Done" is seen as a tick, so it is written only for screen readers.
      note: bad ? (one.problem ?? t.error) : one.status === "skipped" && !here ? t.skipped : one.optional && one.status !== "done" ? t.optional : "",
      spoken: one.status === "done" && !here ? `, ${t.done}` : "",
    }
  }

  /** A link, a button or plain text, whatever this step allows. */
  function part(one: Step, can: boolean, here: boolean, className: string, children: ReactNode) {
    const go = () => { setOpen(false); onStepChange?.(one.id) }
    if (can && one.href) return renderLink({ href: one.href, className, children, onClick: go })
    if (can) return <button type="button" onClick={go} className={className}>{children}</button>
    return <div aria-current={here ? "step" : undefined} className={className}>{children}</div>
  }

  return (
    <nav aria-label={t.label} {...props} className={cn("@container w-full min-w-0 text-sm leading-5 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-2", className)}>
      <ol className={cn("hidden auto-cols-fr grid-flow-col gap-1.5 pb-[5px]", fit.wide)}>
        {steps.map((one) => {
          const { here, can, bad, look, mark, note, spoken } = view(one)
          return (
            <li key={one.id} className="grid min-w-0">
              {part(one, can, here, cn("flex min-h-14 w-full flex-col items-center justify-center rounded-lg border px-2 py-1.5 text-center transition-[translate,box-shadow] duration-100 motion-reduce:transition-none", look, can && press, bad && !here && "border-destructive"), (
                <>
                  <span className="flex max-w-full items-center gap-1.5 font-medium">
                    <span className={cn("contents", bad && !here && "text-destructive")}>{mark}</span>
                    <span className="min-w-0 hyphens-auto [overflow-wrap:anywhere]">{one.label}</span>
                  </span>
                  {spoken && <span className="sr-only">{spoken}</span>}
                  {note && <span className={cn("text-[0.8125rem] leading-[1.125rem] [overflow-wrap:anywhere]", bad && !here && "text-destructive")}><span className="sr-only">, </span>{note}</span>}
                </>
              ))}
            </li>
          )
        })}
      </ol>

      <div className={fit.compact}>
        {/* The same keys, seen from far away. The text below says it in words. */}
        <div aria-hidden className="flex gap-1 pb-[5px]">
          {steps.map((one) => {
            const { look, bad, here } = view(one)
            return <span key={one.id} className={cn("h-3 min-w-0 flex-1 rounded-[4px] border", look, bad && !here && "border-destructive bg-destructive")} />
          })}
        </div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          onClick={() => setOpen(!open)}
          className="-mx-2 mt-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-lg px-2 py-1.5 text-left outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring rtl:text-right"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-base leading-6 font-semibold tracking-[-0.015em] text-foreground [overflow-wrap:anywhere]">{step?.label}</span>
            <span className="block text-muted-foreground [overflow-wrap:anywhere]">{t.position(now + 1, steps.length)}. {next ? t.next(next.label) : t.last}</span>
          </span>
          <span className="sr-only">{t.all}</span>
          <ChevronDown aria-hidden className={cn("text-muted-foreground transition-transform duration-150 motion-reduce:transition-none", open && "rotate-180")} />
        </button>
        {open ? (
          <ol id={id} className="mt-2 grid gap-2 pb-[5px]">
            {steps.map((one) => {
              const { here, can, bad, look, mark, note, spoken } = view(one)
              return (
                <li key={one.id}>
                  {part(one, can, here, cn("flex min-h-12 w-full items-center gap-3 rounded-lg border px-3.5 py-2 text-left rtl:text-right", look, can && press, bad && !here && "border-destructive"), (
                    <>
                      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                        <span className="font-medium">{one.label}</span>
                        {spoken && <span className="sr-only">{spoken}</span>}
                        {note && <span className={cn("block text-[0.8125rem] leading-[1.125rem]", bad && !here && "text-destructive")}><span className="sr-only">, </span>{note}</span>}
                      </span>
                      <span className={cn("contents", bad && !here && "text-destructive")}>{mark}</span>
                    </>
                  ))}
                </li>
              )
            })}
          </ol>
        ) : (
          // A closed list must not hide a problem.
          wrong.map((one) => (
            <p key={one.id} className="mt-1.5 flex gap-2 text-destructive">
              <CircleAlert aria-hidden className="mt-0.5" />
              <span className="min-w-0 [overflow-wrap:anywhere]">{one.label}: {one.problem ?? t.error}</span>
            </p>
          ))
        )}
      </div>
    </nav>
  )
}
