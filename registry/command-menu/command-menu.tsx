"use client"

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ComponentProps, type KeyboardEvent } from "react"
import { Autocomplete } from "@base-ui/react/autocomplete"
import { Dialog } from "@base-ui/react/dialog"
import { ChevronRight, CircleAlert, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { searchCommands, withoutRepeats, type Command, type CommandGroup, type CommandPage, type FoundGroup } from "./command-search"
import { cn } from "@/lib/utils"

export type { Command, CommandGroup, CommandPage }

const english = {
  title: "Command menu",
  placeholder: "Find or do anything",
  recent: "Recent",
  results: "Results",
  close: "Close",
  back: (command: string) => `Let go of ${command}`,
  searching: "Searching…",
  slow: "Still searching. The connection is slow.",
  failed: "The search did not work.",
  retry: "Try again",
  empty: (query: string) => (query ? `Nothing matches “${query}”.` : "Nothing here yet."),
  count: (count: number) => (count === 1 ? "1 result" : `${count} results`),
  first: (shown: number, total: number) => `first ${shown} of ${total}`,
  running: "Working…",
  runFailed: "That did not work.",
  runAgain: "Press Enter to try again.",
}

export type CommandMenuProps = CommandPage & {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Shown first while nothing is typed. You decide what to remember. */
  recent?: readonly Command[]
  /** Commands to offer when nothing matches, such as adding what was typed. */
  whenEmpty?: (query: string) => readonly Command[]
  /** Called if a command fails after the person has closed the menu. Show a toast. */
  onLateError?: (error: unknown, command: Command) => void
  /** The letter that opens and closes the menu together with Command or Ctrl. */
  hotkey?: string | false
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
}

/** Finds and runs commands. Control `open` yourself. */
export function CommandMenu({ open, onOpenChange, hotkey = "k", ...props }: CommandMenuProps) {
  const latest = useRef({ open, onOpenChange })
  useEffect(() => { latest.current = { open, onOpenChange } })
  useEffect(() => {
    if (!hotkey) return
    const press = (event: globalThis.KeyboardEvent) => {
      // `code` finds the same key when the keyboard is set to another alphabet.
      const same = event.key.toLowerCase() === hotkey || (event.key > "\u024f" && event.code === `Key${hotkey.toUpperCase()}`)
      if (!same || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey || event.repeat || event.defaultPrevented) return
      event.preventDefault()
      latest.current.onOpenChange(!latest.current.open)
    }
    window.addEventListener("keydown", press)
    return () => window.removeEventListener("keydown", press)
  }, [hotkey])

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-100 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none dark:bg-black/60" />
        {/* The panel is removed on close, so the next opening starts fresh. */}
        <Panel {...props} close={() => onOpenChange(false)} />
      </Dialog.Portal>
    </Dialog.Root>
  )
}

type Level = { command: Command; page: CommandPage; query: string }
type PanelProps = Omit<CommandMenuProps, "open" | "onOpenChange" | "hotkey"> & { close: () => void }

function Panel({ close, recent = [], whenEmpty, onLateError, messages, placeholder, groups, onSearch }: PanelProps) {
  const t = { ...english, ...messages }
  const input = useRef<HTMLInputElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState("")
  const [held, setHeld] = useState<Level[]>([])
  const [run, setRun] = useState<{ id: string; error?: string }>()
  const busy = useRef(false)
  const here = useRef(false)

  const command = held.at(-1)?.command
  const page = held.at(-1)?.page ?? { placeholder, groups, onSearch }
  const path = held.map((level) => level.command.id).join("/")
  const typed = query.trim()
  // The first level starts with commands. A second level may load its targets at once.
  const search = useSearch(typed || command ? page.onSearch : undefined, path, typed)

  const found = useMemo(() => {
    const own = searchCommands(page.groups ?? [], typed)
    const remembered = !typed && !command && recent.length ? [{ label: t.recent, commands: recent, total: recent.length }] : []
    // Results from elsewhere stay below, so nothing moves under the highlight when they arrive.
    const other = search.groups.map((group) => ({ label: t.results, ...group, commands: group.commands.slice(0, 50), total: group.commands.length }))
    return withoutRepeats([...remembered, ...own, ...other])
  }, [page.groups, typed, command, recent, search.groups, t.recent, t.results])
  const settled = !search.waiting && !search.failed
  const none = found.length === 0
  const offers = none && settled && typed && !command ? (whenEmpty?.(typed) ?? []) : []
  const shown: FoundGroup[] = offers.length ? [{ commands: offers, total: offers.length }] : found
  const count = found.reduce((sum, group) => sum + group.total, 0)

  useEffect(() => {
    here.current = true
    // On phones the on-screen keyboard covers the page. The panel ends above it.
    const view = window.visualViewport
    // `scale` keeps a page that was zoomed with two fingers from looking like a keyboard.
    const fit = () => popup.current?.style.setProperty("--keyboard", `${view ? Math.max(0, window.innerHeight - view.height * view.scale - view.offsetTop) : 0}px`)
    fit()
    view?.addEventListener("resize", fit)
    view?.addEventListener("scroll", fit)
    return () => {
      here.current = false
      view?.removeEventListener("resize", fit)
      view?.removeEventListener("scroll", fit)
    }
  }, [])

  function type(next: string) {
    setQuery(next)
    setRun((now) => (now?.error ? undefined : now))
    list.current?.scrollTo({ top: 0 })
  }

  /** Lets go of one key and of every key after it. */
  function back(to = held.length - 1) {
    if (!held[to] || busy.current) return
    setHeld(held.slice(0, to))
    type(held[to].query)
    input.current?.focus()
  }

  async function choose(item: Command) {
    if (busy.current || item.disabledReason) return
    if (item.next) {
      setHeld([...held, { command: item, page: item.next, query }])
      type("")
      return
    }
    busy.current = true
    try {
      const result = item.onSelect?.()
      if (result instanceof Promise) {
        setRun({ id: item.id })
        await result
      }
      if (here.current) close()
    } catch (error) {
      if (here.current) setRun({ id: item.id, error: error instanceof Error && error.message ? error.message : t.runFailed })
      else onLateError?.(error, item)
    } finally {
      busy.current = false
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return
    if (command && ((event.key === "Backspace" && !query) || event.key === "Escape")) {
      event.preventDefault()
      event.stopPropagation()
      back()
    } else if (event.key === "Enter" && search.failed && shown.length === 0) {
      event.preventDefault()
      search.retry()
    }
  }

  return (
    <Dialog.Viewport className="fixed inset-0 z-50 flex justify-center sm:items-start sm:px-6 sm:pt-[min(16vh,9rem)] sm:pb-6">
      <Dialog.Popup
        ref={popup}
        initialFocus={input}
        className={cn(
          "flex h-full min-h-0 w-full min-w-0 flex-col bg-popover pt-[env(safe-area-inset-top)] pb-[max(var(--keyboard,0px),env(safe-area-inset-bottom))] text-popover-foreground outline-none",
          "sm:h-[min(27rem,100%)] sm:max-w-xl sm:overflow-hidden sm:rounded-2xl sm:border sm:border-border sm:py-0 sm:shadow-2xl",
          "transition-[scale,opacity] duration-100 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none sm:data-starting-style:scale-98"
        )}
      >
        <Dialog.Title className="sr-only">{t.title}</Dialog.Title>
        <Autocomplete.Root
          inline
          open
          mode="none"
          autoHighlight="always"
          keepHighlight
          items={shown.map((group) => ({ ...group, items: group.commands }))}
          itemToStringValue={(item: Command) => item.label}
          value={query}
          // Choosing a row must not type its name.
          onValueChange={(next, details) => { if (details.reason === "input-change" || details.reason === "input-clear") type(next) }}
        >
          <div onKeyDownCapture={onKeyDown} className="flex min-h-16 shrink-0 flex-wrap items-center gap-x-2 border-b border-border px-4 py-2.5">
            {!command && <Search aria-hidden className="size-4 shrink-0 stroke-[1.75] text-muted-foreground sm:mr-0.5" />}
            {held.map((level, index) => (
              <button
                key={level.command.id}
                type="button"
                dir="auto"
                aria-label={t.back(level.command.label)}
                onClick={() => back(index)}
                className={cn(
                  // A chosen command is a key that stays down until you let go of it. Together the keys read as a sentence.
                  "mb-0.5 max-w-[45%] translate-y-[3px] truncate rounded-lg border border-[color-mix(in_oklab,var(--primary)_72%,black)] bg-primary px-3 py-1.5 text-sm leading-5 font-medium text-primary-foreground sm:max-w-[35%]",
                  "shadow-[0_1px_0_color-mix(in_oklab,var(--primary)_72%,black)] transition-[translate,box-shadow] duration-150 ease-out motion-reduce:transition-none",
                  "hover:translate-y-0 hover:shadow-[0_4px_0_color-mix(in_oklab,var(--primary)_72%,black)] starting:translate-y-0 starting:shadow-[0_4px_0_color-mix(in_oklab,var(--primary)_72%,black)]",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  // A phone has room for the last one only.
                  index < held.length - 1 && "max-sm:hidden"
                )}
              >
                {level.command.label}
              </button>
            ))}
            <Autocomplete.Input
              ref={input}
              aria-label={page.placeholder ?? t.placeholder}
              placeholder={page.placeholder ?? t.placeholder}
              enterKeyHint={command ? "done" : "go"}
              spellCheck={false}
              className="h-11 min-w-24 flex-1 bg-transparent px-0.5 text-base text-foreground outline-none placeholder:text-muted-foreground"
            />
            <Dialog.Close className="-mr-2 h-11 shrink-0 rounded-lg px-2 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring sm:sr-only sm:focus-visible:not-sr-only sm:focus-visible:h-9 sm:focus-visible:px-2">
              {t.close}
            </Dialog.Close>
          </div>

          <div ref={list} className="min-h-0 flex-1 scroll-py-2 overflow-y-auto overscroll-contain p-2">
            <div role="status" className={cn("px-2.5 text-sm leading-5", none && !search.failed ? "py-3" : "sr-only", !search.waiting && "text-foreground")}>
              {search.waiting ? none && (search.slow ? t.slow : t.searching) : none ? !search.failed && t.empty(typed) : typed && t.count(count)}
            </div>
            <Autocomplete.List aria-label={t.title} className="outline-none">
              {(group: FoundGroup & { items: Command[] }) => (
                <Autocomplete.Group key={group.label ?? ""} items={group.items} className="not-last:mb-2">
                  {group.label && (
                    <Autocomplete.GroupLabel className="px-2.5 pt-1.5 pb-1 text-[0.8125rem] leading-5 text-muted-foreground">
                      {group.label}
                      {group.total > group.items.length && `, ${t.first(group.items.length, group.total)}`}
                    </Autocomplete.GroupLabel>
                  )}
                  <Autocomplete.Collection>
                    {(item: Command) => <Row key={item.id} item={item} run={run?.id === item.id ? run : undefined} t={t} onChoose={() => choose(item)} />}
                  </Autocomplete.Collection>
                </Autocomplete.Group>
              )}
            </Autocomplete.List>
            {search.waiting && !none && <p aria-hidden className="px-2.5 py-2 text-sm leading-5 text-muted-foreground">{search.slow ? t.slow : t.searching}</p>}
            {search.failed && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-2 text-sm leading-5">
                <p role="alert" className="flex gap-2 text-destructive">
                  <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 stroke-[1.75]" />
                  {t.failed}
                </p>
                <Button variant="secondary" size="sm" onClick={() => { input.current?.focus(); search.retry() }}>{t.retry}</Button>
              </div>
            )}
          </div>
          <p role="alert" className="sr-only">{run?.error && `${run.error} ${t.runAgain}`}</p>
        </Autocomplete.Root>
      </Dialog.Popup>
    </Dialog.Viewport>
  )
}

function Row({ item, run, t, onChoose }: { item: Command; run?: { error?: string }; t: typeof english; onChoose: () => void }) {
  const running = run && !run.error
  const under = item.disabledReason ?? (run?.error ? `${run.error} ${t.runAgain}` : "")
  return (
    <Autocomplete.Item
      value={item}
      disabled={Boolean(item.disabledReason)}
      aria-busy={running || undefined}
      onClick={onChoose}
      className={cn(
        "group/row flex min-h-10 cursor-default scroll-my-2 items-start gap-2.5 rounded-lg px-2.5 py-2.5 text-sm leading-5 outline-none select-none",
        "data-disabled:text-muted-foreground data-highlighted:bg-accent data-highlighted:not-data-disabled:text-accent-foreground pointer-coarse:min-h-12 pointer-coarse:py-3.5",
        // Contrast themes of Windows remove background colours.
        "-outline-offset-2 forced-colors:data-highlighted:[outline:2px_solid_Highlight]"
      )}
    >
      {item.icon && <span aria-hidden className="flex h-5 shrink-0 items-center text-muted-foreground [&_svg]:size-4 [&_svg]:stroke-[1.75]">{item.icon}</span>}
      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
        <span className="mr-2">{item.label}</span>
        {item.detail && <span className="text-muted-foreground">{item.detail}</span>}
        {under && <span className={cn("mt-0.5 block text-[0.8125rem] leading-[1.125rem]", run?.error && "text-destructive")}>{under}</span>}
      </span>
      {running ? (
        <span className="flex h-5 shrink-0 items-center gap-2 text-[0.8125rem] text-muted-foreground">
          <span aria-hidden className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-pulse" />
          {t.running}
        </span>
      ) : item.next ? (
        <ChevronRight aria-hidden className="mt-0.5 size-4 shrink-0 stroke-[1.75] text-muted-foreground rtl:-scale-x-100" />
      ) : (
        item.keys && <Keys keys={item.keys} />
      )}
    </Autocomplete.Item>
  )
}

function Keys({ keys }: { keys: readonly string[] }) {
  return (
    <span className="flex shrink-0 gap-1 pointer-coarse:hidden">
      {keys.map((key, index) => (
        <kbd key={index} className="grid h-[18px] min-w-5 place-items-center rounded-[5px] border border-border bg-background px-1 font-sans text-xs leading-none text-foreground shadow-[0_2px_0_var(--border)]">
          {key}
        </kbd>
      ))}
    </span>
  )
}

type Answer = { key: string; path: string; groups: readonly CommandGroup[]; failed?: boolean }
const nothing: readonly CommandGroup[] = []

/** Waits for a pause in typing, stops the old search and ignores its answer. */
function useSearch(search: CommandPage["onSearch"], path: string, query: string) {
  const [answer, setAnswer] = useState<Answer>()
  const [attempt, setAttempt] = useState(0)
  const [slowKey, setSlowKey] = useState("")
  const key = `${path}\n${query}\n${attempt}`
  const on = Boolean(search)
  const latest = useRef(search)
  useEffect(() => { latest.current = search })
  useEffect(() => {
    if (!on) return
    const stop = new AbortController()
    const slow = setTimeout(() => setSlowKey(key), 4000)
    const start = setTimeout(async () => {
      let next: Answer
      try {
        next = { key, path, groups: (await latest.current?.(query, stop.signal)) ?? nothing }
      } catch {
        next = { key, path, groups: nothing, failed: true }
      }
      clearTimeout(slow)
      if (!stop.signal.aborted) setAnswer(next)
    }, query ? 150 : 0)
    return () => {
      clearTimeout(slow)
      clearTimeout(start)
      stop.abort()
    }
  }, [on, key, path, query])

  const waiting = on && answer?.key !== key
  return {
    waiting,
    slow: waiting && slowKey === key,
    failed: on && !waiting && Boolean(answer?.failed),
    // Older results stay until the new ones arrive, but only on the same level.
    groups: on && answer?.path === path ? answer.groups : nothing,
    retry: () => setAttempt((n) => n + 1),
  }
}

const never = () => () => {}

export type CommandMenuTriggerProps = ComponentProps<"button"> & { hotkey?: string | false }

/** Looks like a search field and shows the keys that open the menu. */
export function CommandMenuTrigger({ hotkey = "k", className, children = english.placeholder, ...props }: CommandMenuTriggerProps) {
  const apple = useSyncExternalStore(never, () => /Mac|iPhone|iPad/.test(navigator.platform), () => false)
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-keyshortcuts={hotkey ? `${apple ? "Meta" : "Control"}+${hotkey.toUpperCase()}` : undefined}
      {...props}
      className={cn(
        "flex h-10 w-full min-w-0 items-center gap-2.5 rounded-lg border border-input bg-background px-3 text-left text-sm text-muted-foreground hover:border-foreground/60 focus-visible:outline-2 focus-visible:outline-ring rtl:text-right pointer-coarse:h-11",
        className
      )}
    >
      <Search aria-hidden className="size-4 shrink-0 stroke-[1.75]" />
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {hotkey && <span aria-hidden className="flex"><Keys keys={[apple ? "⌘" : "Ctrl", hotkey.toUpperCase()]} /></span>}
    </button>
  )
}
