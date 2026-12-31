"use client"

import { useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"

type Key = { show: string; say: string }
const mac: Record<string, Key> = {
  ctrl: { show: "⌃", say: "Control" },
  alt: { show: "⌥", say: "Option" },
  shift: { show: "⇧", say: "Shift" },
  mod: { show: "⌘", say: "Command" },
  enter: { show: "↵", say: "Return" },
  backspace: { show: "⌫", say: "Delete" },
}
const windows: Record<string, Key> = {
  mod: { show: "Ctrl", say: "Control" },
  ctrl: { show: "Ctrl", say: "Control" },
  alt: { show: "Alt", say: "Alt" },
  shift: { show: "Shift", say: "Shift" },
  enter: { show: "Enter", say: "Enter" },
  backspace: { show: "Backspace", say: "Backspace" },
}
const both: Record<string, Key> = {
  esc: { show: "Esc", say: "Escape" },
  tab: { show: "Tab", say: "Tab" },
  space: { show: "Space", say: "Space" },
  up: { show: "↑", say: "Up" },
  down: { show: "↓", say: "Down" },
  left: { show: "←", say: "Left" },
  right: { show: "→", say: "Right" },
}

const never = () => () => {}
const isMac = () => /mac|iphone|ipad/i.test(navigator.platform)
// Each system writes the helper keys in its own order.
const order = { mac: ["ctrl", "alt", "shift", "mod"], windows: ["mod", "ctrl", "alt", "shift"] }

export type ShortcutKeyProps = {
  /** Keys with a plus: "mod+k", "mod+shift+p", "esc". `mod` is Command on a Mac and Ctrl elsewhere. */
  keys: string
  className?: string
}

/** The keys as they are printed on this computer. The server cannot know them, so they become visible in the browser. */
export function ShortcutKey({ keys, className }: ShortcutKeyProps) {
  const onMac = useSyncExternalStore<boolean | null>(never, isMac, () => null)
  const system = onMac ? "mac" : "windows"
  const names = { ...both, ...(onMac ? mac : windows) }
  const rank = (key: string) => (order[system].indexOf(key) + 1) || 9
  const list = keys.toLowerCase().split("+").sort((a, b) => rank(a) - rank(b)).map((key) => names[key] ?? { show: key.toUpperCase(), say: key.toUpperCase() })
  return (
    <span dir="ltr" className={cn("inline-flex align-middle whitespace-nowrap", onMac === null && "invisible", className)}>
      <span className="sr-only">{list.map((key) => key.say).join(" ")}</span>
      <span aria-hidden className="inline-flex gap-1 pb-0.5">
        {list.map((key) => (
          <kbd key={key.say} className="grid h-[1.375rem] min-w-[1.375rem] place-items-center rounded-[5px] border border-border bg-background px-1.5 font-sans text-xs leading-none font-medium text-foreground shadow-[0_2px_0_var(--border)]">{key.show}</kbd>
        ))}
      </span>
    </span>
  )
}
