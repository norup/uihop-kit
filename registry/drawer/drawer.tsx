"use client"

import { createContext, use, useEffect, useId, useImperativeHandle, useRef, useState, useSyncExternalStore, type ComponentProps, type ReactNode, type Ref } from "react"
import { Drawer as Base } from "@base-ui/react/drawer"
import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const english = {
  close: "Close",
  unsaved: "Your changes are not saved.",
  keep: "Keep editing",
  discard: "Discard changes",
}

const sizes = { sm: "sm:max-w-sm", md: "sm:max-w-md", lg: "sm:max-w-xl" }

type Place = "down" | "left" | "right"
const wide = "(min-width: 40rem)"
const watch = (changed: () => void) => {
  const query = window.matchMedia(wide)
  query.addEventListener("change", changed)
  return () => query.removeEventListener("change", changed)
}
/** A sheet from below on phones. From 640px up it comes from the side where lines end. */
const readPlace = (): Place => (!window.matchMedia(wide).matches ? "down" : document.documentElement.dir === "rtl" ? "left" : "right")

type Shared = {
  place: Place
  asking: boolean
  unsaved: boolean
  popup: Ref<HTMLDivElement>
  keep: () => void
  discard: () => void
  t: typeof english
}
const Context = createContext<Shared | null>(null)

export type DrawerActions = {
  /** Closes it, after a question if something is not saved. */
  close: () => void
  /** Runs `then` at once, or after "Discard changes" if something is not saved. Use it to show another record. */
  leave: (then: () => void) => void
}

export type DrawerProps = Omit<Base.Root.Props, "children" | "actionsRef" | "swipeDirection" | "snapPoints" | "modal"> & {
  children?: ReactNode
  /** Set it while there are changes to lose. The drawer then asks before it closes. */
  unsaved?: boolean
  /** By default the page beside it stays usable, and a phone sheet covers the page. */
  modal?: boolean
  actions?: Ref<DrawerActions>
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
}

/** Holds the open state. Use `open` and `onOpenChange` to control it yourself. */
export function Drawer({ unsaved = false, modal, actions, messages, onOpenChange, disablePointerDismissal, children, ...props }: DrawerProps) {
  const place = useSyncExternalStore(watch, readPlace, (): Place => "right")
  const covers = modal ?? place === "down"
  const root = useRef<Base.Root.Actions>(null)
  const popup = useRef<HTMLDivElement>(null)
  const allowed = useRef(false)
  const before = useRef<Element>(null)
  const [next, setNext] = useState<{ then: () => void }>()
  const asking = Boolean(next) && unsaved

  function close() {
    allowed.current = true
    root.current?.close()
    allowed.current = false
  }

  function ask(then: () => void) {
    if (!asking) before.current = document.activeElement
    setNext({ then })
    // A drawer with something in the way moves a little and does not shut.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const push = place === "down" ? "0 28px" : place === "left" ? "-28px 0" : "28px 0"
    popup.current?.animate([{ translate: "0 0" }, { translate: push, offset: 0.3, easing: "ease-out" }, { translate: "0 0" }], { duration: 260, easing: "ease-in" })
  }

  const leave = (then: () => void) => (unsaved ? ask(then) : then())
  useImperativeHandle(actions, () => ({ close: () => leave(close), leave }))

  function keep() {
    setNext(undefined)
    if (before.current instanceof HTMLElement && popup.current?.contains(before.current)) before.current.focus()
    else popup.current?.focus()
  }

  return (
    <Context value={{ place, asking, unsaved, popup, keep, discard: () => { setNext(undefined); next?.then() }, t: { ...english, ...messages } }}>
      <Base.Root
        {...props}
        actionsRef={root}
        modal={covers}
        disablePointerDismissal={disablePointerDismissal ?? !covers}
        swipeDirection={place}
        onOpenChange={(open, details) => {
          if (!open && unsaved && !allowed.current) {
            details.cancel()
            // Escape a second time means "go back to editing".
            if (asking && details.reason === "escape-key") keep()
            else ask(close)
            return
          }
          setNext(undefined)
          onOpenChange?.(open, details)
        }}
      >
        <Base.VirtualKeyboardProvider>{children}</Base.VirtualKeyboardProvider>
      </Base.Root>
    </Context>
  )
}

/** Opens the drawer. Pass your own button with `render`. */
export const DrawerTrigger = Base.Trigger

/** Closes the drawer. Pass your own button with `render`. */
export const DrawerClose = Base.Close

function useDrawer() {
  const shared = use(Context)
  if (!shared) throw new Error("Put DrawerContent inside Drawer.")
  return shared
}

export type DrawerContentProps = Omit<ComponentProps<typeof Base.Popup>, "title" | "className" | "ref"> & {
  /** Names the drawer for everyone, including screen readers. */
  title: ReactNode
  description?: ReactNode
  size?: keyof typeof sizes
  className?: string
}

/** The panel: beside the page on wide screens, a bottom sheet on phones. */
export function DrawerContent({ title, description, size = "md", className, children, ...props }: DrawerContentProps) {
  const { place, popup, asking, unsaved, t } = useDrawer()
  const sheet = place === "down"
  return (
    <Base.Portal>
      {sheet && <Base.Backdrop className="fixed inset-0 z-50 bg-black/40 opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-250 data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:duration-0 motion-reduce:transition-none dark:bg-black/60" />}
      <Base.Viewport className={cn("pointer-events-none fixed inset-0 z-50 flex", sheet ? "items-end pt-8" : "justify-end")}>
        <Base.Popup
          ref={popup}
          data-asking={asking || undefined}
          className={cn(
            "group/drawer pointer-events-auto relative flex min-h-0 w-full min-w-0 flex-col bg-background text-foreground outline-none data-swiping:select-none",
            "transition-transform duration-250 ease-[cubic-bezier(.3,.7,.2,1)] data-swiping:duration-0 motion-reduce:transition-none",
            // The shadow below the sheet fills the gap while a finger pulls it up.
            sheet ? "max-h-full rounded-t-2xl border-t border-border [box-shadow:0_4rem_0_var(--background)] [transform:translateY(var(--drawer-swipe-movement-y,0px))] data-ending-style:[transform:translateY(100%)] data-starting-style:[transform:translateY(100%)]"
              : "h-full border-s border-border shadow-2xl [transform:translateX(var(--drawer-swipe-movement-x,0px))]",
            place === "right" && "data-ending-style:[transform:translateX(100%)] data-starting-style:[transform:translateX(100%)]",
            place === "left" && "data-ending-style:[transform:translateX(-100%)] data-starting-style:[transform:translateX(-100%)]",
            sizes[size],
            className
          )}
          {...props}
        >
          {sheet && <span aria-hidden className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-input" />}
          <header className={cn("shrink-0 ps-5 pe-16 pb-4 sm:ps-6", sheet ? "pt-3" : "pt-6")}>
            <Base.Title className="text-xl leading-7 font-semibold tracking-[-0.025em] text-balance [overflow-wrap:anywhere]">{title}</Base.Title>
            {description && <Base.Description className="mt-1 text-sm leading-5 text-pretty text-muted-foreground [overflow-wrap:anywhere]">{description}</Base.Description>}
          </header>
          {children}
          {asking && <Question />}
          {unsaved && <StayOnPage />}
          {/* Last in the page order, so focus starts on the content and not on this button. */}
          <Base.Close
            aria-label={t.close}
            className={cn("absolute end-3.5 grid size-10 place-items-center rounded-lg text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring", sheet ? "top-3" : "top-5")}
          >
            <X aria-hidden className="size-4" strokeWidth={1.75} />
          </Base.Close>
        </Base.Popup>
      </Base.Viewport>
    </Base.Portal>
  )
}

const footer = "shrink-0 border-t border-border px-5 pt-4 sm:px-6"
// On phones the footer rises above the on-screen keyboard.
const lift = "pb-[calc(1rem+max(env(safe-area-inset-bottom),var(--drawer-keyboard-inset,0px)))]"

/** Takes the place of the footer, where the eyes and the thumb already are. */
function Question() {
  const { keep, discard, t } = useDrawer()
  const id = useId()
  const first = useRef<HTMLButtonElement>(null)
  useEffect(() => first.current?.focus(), [])
  return (
    <div role="group" aria-labelledby={id} className={cn(footer, lift)}>
      <p id={id} className="text-sm leading-5 font-medium">{t.unsaved}</p>
      <div className="mt-3 flex flex-wrap gap-2 *:grow">
        <Button variant="secondary" onClick={discard}>{t.discard}</Button>
        <Button ref={first} onClick={keep}>{t.keep}</Button>
      </div>
    </div>
  )
}

/** The browser asks its own question before a reload or a closed tab. */
function StayOnPage() {
  useEffect(() => {
    const stay = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener("beforeunload", stay)
    return () => window.removeEventListener("beforeunload", stay)
  }, [])
  return null
}

/** The part that scrolls when the content is long. */
export function DrawerBody({ className, ...props }: ComponentProps<typeof Base.Content>) {
  return <Base.Content className={cn("min-h-0 flex-1 touch-auto overflow-y-auto overscroll-contain px-5 pt-1 pb-6 text-sm sm:px-6", className as string)} {...props} />
}

/** Stays visible below the scrolling body. Put the main action last. */
export function DrawerFooter({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn(footer, lift, "flex flex-wrap justify-end gap-2 *:grow group-data-asking/drawer:hidden sm:*:grow-0", className)} {...props} />
}
