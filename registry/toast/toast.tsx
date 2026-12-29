"use client"

import type { ReactNode } from "react"
import { Toast as Base } from "@base-ui/react/toast"
import { CircleCheck, OctagonAlert, X } from "lucide-react"

import { cn } from "@/lib/utils"

const actionStyle =
  "h-7 rounded-md border border-border px-2.5 text-[13px] font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:h-9"

const manager = Base.createToastManager()

export type ToastOptions = {
  title: string
  description?: ReactNode
  /** An `error` stays until the person dismisses it. */
  tone?: "neutral" | "positive" | "error"
  /** One way to respond, such as Undo. The message closes when it is used. */
  action?: { label: string; onClick: () => void }
  /** Milliseconds on screen. `0` keeps it. Default: 5 seconds, 10 with an action, and no limit for errors. */
  duration?: number
}

/** Shows a message and returns its id. Call it from events, not while rendering. */
export function toast({ title, description, tone = "neutral", action, duration }: ToastOptions) {
  const id: string = manager.add({
    title,
    description,
    type: tone,
    timeout: duration ?? (tone === "error" ? 0 : action ? 10_000 : 5_000),
    actionProps: action && {
      children: action.label,
      onClick: () => {
        manager.close(id)
        action.onClick()
      },
    },
  })
  return id
}

/** Removes a message early, for example when an error has been solved. */
export function dismissToast(id: string) {
  manager.close(id)
}

export type ToastProviderProps = {
  children?: ReactNode
  /** How many messages are visible at once. Older ones wait and come back. */
  limit?: number
  /** Accessible name of the corner button. */
  dismissLabel?: string
}

/** Put this once around the app. */
export function ToastProvider({ children, limit = 3, dismissLabel = "Dismiss" }: ToastProviderProps) {
  return (
    <Base.Provider toastManager={manager} limit={limit}>
      {children}
      <Base.Portal>
        <Base.Viewport className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[60] mx-auto flex max-w-sm flex-col-reverse outline-none sm:right-6 sm:bottom-6 sm:left-auto sm:w-96">
          <ToastList dismissLabel={dismissLabel} />
        </Base.Viewport>
      </Base.Portal>
    </Base.Provider>
  )
}

function ToastList({ dismissLabel }: { dismissLabel: string }) {
  const { toasts } = Base.useToastManager()
  return toasts.map((item) => (
    <Base.Root
      key={item.id}
      toast={item}
      className="mt-2 h-(--toast-height) translate-x-(--toast-swipe-movement-x) translate-y-(--toast-swipe-movement-y) rounded-xl outline-none transition-[height,margin,opacity,translate] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring data-ending-style:mt-0 data-ending-style:h-0 data-ending-style:opacity-0 data-limited:hidden data-starting-style:translate-y-3 data-starting-style:opacity-0 data-swiping:transition-none motion-reduce:transition-none"
    >
      <Base.Content className="flex items-start gap-3 rounded-xl border border-border bg-popover py-2.5 pr-2 pl-4 text-sm leading-5 text-popover-foreground shadow-lg">
        {item.type === "positive" && <CircleCheck aria-hidden className="mt-1.5 size-4 shrink-0" strokeWidth={1.75} />}
        {item.type === "error" && (
          <OctagonAlert aria-hidden className="mt-1.5 size-4 shrink-0 text-destructive" strokeWidth={1.75} />
        )}
        <div className="min-w-0 flex-1 py-1 break-words">
          <Base.Title className="font-medium" />
          <Base.Description className="mt-0.5 text-pretty text-muted-foreground" />
          {item.description && <Base.Action className={cn(actionStyle, "mt-2.5")} />}
        </div>
        {!item.description && <Base.Action className={cn(actionStyle, "shrink-0")} />}
        <Base.Close
          aria-label={dismissLabel}
          // Every message is fully visible here, so its button is never hidden from screen readers.
          aria-hidden={false}
          className="-ml-1.5 grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:size-9"
        >
          <X aria-hidden className="size-4" strokeWidth={1.75} />
        </Base.Close>
      </Base.Content>
    </Base.Root>
  ))
}
