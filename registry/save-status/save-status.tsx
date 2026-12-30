"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Check } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const english = {
  unsaved: "Not saved yet",
  saving: "Saving…",
  saved: "Saved",
  failed: "Not saved",
  retry: "Try again",
  /** After a failure: how old the stored version is. */
  lastSaved: (time: string) => `Last saved at ${time}`,
}

export type SaveStatusProps = {
  status: "idle" | "unsaved" | "saving" | "saved" | "failed"
  /** After a failure: why, and what happens to the text. */
  error?: ReactNode
  /** The last successful save. Set it in the browser, after a save. */
  savedAt?: Date
  onRetry?: () => Promise<unknown> | void
  locale?: string
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

const wait = 400 // A save that is faster than this never shows "Saving…".
const hold = 600 // Once "Saving…" is visible, it stays long enough to read.

/** Tells if the text is safe. The key is up while something is not saved, and down when it is. */
export function SaveStatus({ status, error, savedAt, onRetry, locale = "en", messages, className }: SaveStatusProps) {
  const t = { ...english, ...messages }
  const [shown, setShown] = useState(status)
  const since = useRef(0)
  const root = useRef<HTMLDivElement>(null)

  // "Not saved" and "Not saved yet" must appear at once. Good news may come a little late, never early.
  if (shown !== status && (status === "unsaved" || status === "idle")) setShown(status)
  useEffect(() => {
    if (shown === status) return
    const delay =
      status === "saving" ? (shown === "unsaved" ? wait : 0) :
      shown === "saving" ? Math.max(0, since.current + hold - performance.now()) : 0
    const timer = setTimeout(() => {
      if (status === "saving") since.current = performance.now()
      // The retry button is about to go. Focus stays here instead of jumping to the top of the page.
      if (status === "saved" && root.current?.contains(document.activeElement)) root.current.focus()
      setShown(status)
    }, delay)
    return () => clearTimeout(timer)
  }, [status, shown])

  // The button stays through a retry, so it can be pressed again from the same place.
  const [trouble, setTrouble] = useState(false)
  if (shown === "failed" && !trouble) setTrouble(true)
  if ((shown === "saved" || shown === "idle" || shown === "unsaved") && trouble) setTrouble(false)

  const words = [t.unsaved, t.saving, t.saved, t.failed]
  const word = shown === "idle" ? "" : t[shown]
  const details = shown === "failed" ? [error, savedAt && t.lastSaved(savedAt.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" }))].filter(Boolean) : []
  const up = shown === "unsaved" || shown === "failed" || shown === "saving"

  return (
    <div ref={root} tabIndex={-1} data-status={shown} className={cn("flex min-h-8 max-w-full min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-5 text-foreground outline-none", className)}>
      <span className={cn("flex min-w-0 items-center gap-2 transition-opacity duration-150 motion-reduce:transition-none", shown === "idle" && "opacity-0")}>
        <span
          aria-hidden
          className={cn(
            "grid size-5 shrink-0 place-items-center rounded-[5px] border text-xs leading-none font-bold transition-[translate,box-shadow,background-color] duration-150 motion-reduce:transition-none",
            up && "-translate-y-[3px] border-input bg-background shadow-[0_4px_0_color-mix(in_oklab,var(--input)_55%,var(--background))]",
            shown === "saving" && "animate-pulse",
            shown === "failed" && "border-destructive text-destructive shadow-[0_4px_0_color-mix(in_oklab,var(--destructive)_60%,var(--background))]",
            !up && "border-[color-mix(in_oklab,var(--primary)_72%,black)] bg-primary text-primary-foreground shadow-[0_1px_0_color-mix(in_oklab,var(--primary)_72%,black)]"
          )}
        >
          {shown === "saved" && <Check className="size-3.5 stroke-[2.5]" />}
          {shown === "failed" && "!"}
        </span>
        {/* All the words lie in one cell, so the longest one keeps the width and nothing beside it moves. */}
        <span className="grid min-w-0">
          {!trouble && words.map((other) => <span key={other} aria-hidden className="invisible col-start-1 row-start-1 h-0 overflow-hidden">{other}</span>)}
          <span className={cn("col-start-1 row-start-1 font-medium", shown === "failed" && "text-destructive")}>{word}</span>
        </span>
      </span>
      {trouble && onRetry && <Button variant="secondary" size="sm" pending={shown === "saving" || status === "saving"} onClick={() => void onRetry()}>{t.retry}</Button>}
      {details.length > 0 && (
        <span className="w-full min-w-0 text-muted-foreground [overflow-wrap:anywhere]">
          {details.map((detail, index) => <span key={index}>{index > 0 && " "}{detail}</span>)}
        </span>
      )}
      <Announcer word={word} shown={shown} error={error} />
    </div>
  )
}

/** Speaks about trouble and its end. It does not speak after every pause in typing. */
function Announcer({ word, shown, error }: { word: string; shown: SaveStatusProps["status"]; error?: ReactNode }) {
  const [spoken, setSpoken] = useState<"" | "failed" | "saved">("")
  if (shown === "failed" && spoken !== "failed") setSpoken("failed")
  if (shown === "saved" && spoken === "failed") setSpoken("saved")
  if (shown === "unsaved" && spoken === "saved") setSpoken("")
  return <span role="status" className="sr-only">{spoken === shown && spoken && <>{word}. {spoken === "failed" && error}</>}</span>
}
