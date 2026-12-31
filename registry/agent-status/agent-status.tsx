import type { ComponentProps, ReactNode } from "react"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

const english = {
  working: "Working",
  waiting: "Waiting for you",
  stuck: "Stuck",
  done: "Done",
  stopped: "Stopped",
}

export type AgentState = keyof typeof english

export type AgentStatusProps = Omit<ComponentProps<"span">, "children"> & {
  state: AgentState
  /** After the word, such as "for 12 min". */
  detail?: ReactNode
  /** Only the key, for a place that already says the word. Screen readers still hear it. */
  hideLabel?: boolean
  /** The same shape without colour, for an agent that can wait. Colour is then left for the ones that cannot. */
  quiet?: boolean
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
}

const face: Record<AgentState, string> = {
  // Down, like a key that somebody holds: it is busy and asks for nothing.
  working: "border-[color-mix(in_oklab,var(--primary)_60%,black)] bg-primary",
  // Up. It can only go on when you press it.
  waiting: "-translate-y-[3px] border-foreground bg-primary shadow-[0_4px_0_var(--foreground)]",
  // Jammed: neither up nor down.
  stuck: "-translate-y-px rotate-[18deg] border-destructive bg-background shadow-[0_2px_0_var(--destructive)]",
  done: "border-input bg-background text-foreground",
  stopped: "border-dashed border-input bg-background",
}

const calm: Partial<Record<AgentState, string>> = {
  working: "border-muted-foreground/60 bg-muted",
  waiting: "-translate-y-[3px] border-muted-foreground bg-background shadow-[0_4px_0_var(--muted-foreground)]",
  stuck: "-translate-y-px rotate-[18deg] border-muted-foreground bg-background shadow-[0_2px_0_var(--muted-foreground)]",
}

/** What an agent is doing now. The small key stands up when the agent waits for a person. */
export function AgentStatus({ state, detail, hideLabel, quiet, messages, className, ...props }: AgentStatusProps) {
  const word = messages?.[state] ?? english[state]
  return (
    <span data-state={state} className={cn("inline-flex max-w-full min-w-0 items-baseline gap-2 text-sm leading-5 text-foreground", className)} {...props}>
      <span aria-hidden className={cn("relative top-0.5 grid size-3.5 shrink-0 place-items-center rounded-[4px] border transition-[translate,rotate,box-shadow] duration-200 motion-reduce:transition-none", (quiet && calm[state]) || face[state])}>
        {state === "done" && <Check className="size-2.5 stroke-[3.5]" />}
      </span>
      <span className={hideLabel ? "sr-only" : "min-w-0 [overflow-wrap:anywhere]"}>
        <span className={cn(state === "waiting" || state === "stuck" ? "font-semibold" : "font-medium")}>{word}</span>
        {detail && <span className="text-muted-foreground"> {detail}</span>}
      </span>
    </span>
  )
}
