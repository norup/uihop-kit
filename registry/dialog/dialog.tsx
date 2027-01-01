"use client"

import type { ComponentProps, ReactNode } from "react"
import { Dialog as Base } from "@base-ui/react/dialog"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"

const sizes = { sm: "sm:max-w-sm", md: "sm:max-w-lg", lg: "sm:max-w-2xl" }

/** Holds the open state. Use `open` and `onOpenChange` to control it yourself. */
export const Dialog = Base.Root

/** Opens the dialog. Pass your own button with `render`. */
export const DialogTrigger = Base.Trigger

/** Closes the dialog. Pass your own button with `render`. */
export const DialogClose = Base.Close

export type DialogContentProps = Omit<ComponentProps<typeof Base.Popup>, "title" | "className"> & {
  /** Names the dialog for everyone, including screen readers. */
  title: ReactNode
  description?: ReactNode
  size?: keyof typeof sizes
  /** Accessible name of the corner button. */
  closeLabel?: string
  className?: string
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

/** The panel: centred on wide screens, a bottom sheet on phones. */
export function DialogContent({
  title,
  description,
  size = "md",
  closeLabel = "Close",
  className,
  children,
  ...props
}: DialogContentProps) {
  return (
    <Base.Portal>
      <Base.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none dark:bg-black/60" />
      <Base.Viewport ref={aboveKeyboard} className="fixed inset-0 z-50 flex items-end justify-center pt-10 pb-(--keyboard) sm:items-center sm:p-6 sm:pb-[calc(1.5rem+var(--keyboard,0px))]">
        <Base.Popup
          className={cn(
            "relative flex max-h-full min-h-0 w-full flex-col rounded-t-2xl border border-b-0 border-border bg-background pb-[env(safe-area-inset-bottom)] text-foreground shadow-xl outline-none sm:rounded-2xl sm:border-b sm:pb-0",
            "transition-[translate,scale,opacity] duration-150 ease-out motion-reduce:transition-none",
            "data-ending-style:translate-y-full data-starting-style:translate-y-full",
            "sm:data-ending-style:translate-y-0 sm:data-ending-style:scale-98 sm:data-ending-style:opacity-0 sm:data-starting-style:translate-y-0 sm:data-starting-style:scale-98 sm:data-starting-style:opacity-0",
            sizes[size],
            className
          )}
          {...props}
        >
          <header className="shrink-0 px-5 pt-5 pr-14 pb-4 sm:px-6 sm:pt-6 sm:pr-16">
            <Base.Title className="text-lg leading-6 font-semibold tracking-tight text-balance">{title}</Base.Title>
            {description && (
              <Base.Description className="mt-1.5 text-sm leading-5 text-pretty text-muted-foreground">
                {description}
              </Base.Description>
            )}
          </header>
          {children}
          {/* Last in the page order, so focus starts on the content and not on this button. */}
          <Base.Close
            aria-label={closeLabel}
            className="absolute top-3.5 right-3.5 grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring sm:top-4.5 sm:right-4.5"
          >
            <X aria-hidden className="size-4" strokeWidth={1.75} />
          </Base.Close>
        </Base.Popup>
      </Base.Viewport>
    </Base.Portal>
  )
}

/** The part that scrolls when the content is long. */
export function DialogBody({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-1 pb-5 text-sm sm:px-6 sm:pb-6", className)}
      {...props}
    />
  )
}

/** Stays visible below the scrolling body. Put the main action last. */
export function DialogFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex shrink-0 flex-wrap justify-end gap-2 border-t border-border px-5 py-4 *:grow sm:px-6 sm:*:grow-0",
        className
      )}
      {...props}
    />
  )
}
