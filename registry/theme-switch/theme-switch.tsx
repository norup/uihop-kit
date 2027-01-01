"use client"

import { useId, useSyncExternalStore } from "react"
import { Monitor, Moon, Sun } from "lucide-react"

import { themeKey } from "@/components/ui/theme-script"
import { cn } from "@/lib/utils"

export type Theme = "light" | "dark" | "system"

function read(): Theme {
  try {
    const saved = localStorage.getItem(themeKey)
    return saved === "light" || saved === "dark" ? saved : "system"
  } catch {
    return "system"
  }
}
function save(theme: Theme) {
  try {
    if (theme === "system") localStorage.removeItem(themeKey)
    else localStorage.setItem(themeKey, theme)
  } catch {
    // Storage is blocked. The page then stays with the computer.
  }
  window.dispatchEvent(new Event("themechange"))
}
function subscribe(changed: () => void) {
  window.addEventListener("storage", changed)
  window.addEventListener("themechange", changed)
  return () => {
    window.removeEventListener("storage", changed)
    window.removeEventListener("themechange", changed)
  }
}

const english = { label: "Theme", light: "Light", dark: "Dark", system: "System" }
const icons = { light: Sun, dark: Moon, system: Monitor }

export type ThemeSwitchProps = {
  /** Only when you keep the choice yourself. Then the switch does not touch the page. */
  value?: Theme
  onValueChange?: (theme: Theme) => void
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

/** Light, dark, or the same as the computer. Needs `ThemeScript` in the root layout. */
export function ThemeSwitch({ value, onValueChange, messages, className }: ThemeSwitchProps) {
  const t = { ...english, ...messages }
  const name = useId()
  // The server does not know the choice, so nothing is down until the browser has read it.
  const saved = useSyncExternalStore<Theme | null>(subscribe, read, () => null)
  const chosen = value ?? saved
  return (
    <fieldset className={cn("inline-flex max-w-full min-w-0 flex-wrap gap-1 rounded-lg bg-muted p-1 pb-[5px]", className)}>
      <legend className="sr-only">{t.label}</legend>
      {(["light", "dark", "system"] as const).map((theme) => {
        const Icon = icons[theme]
        return (
          <label key={theme} className="relative flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-sm font-medium text-foreground transition-colors duration-100 hover:bg-foreground/5 has-checked:bg-primary has-checked:text-primary-foreground forced-colors:has-checked:bg-[Highlight] forced-colors:has-checked:text-[HighlightText] forced-colors:has-checked:forced-color-adjust-none has-checked:shadow-[0_1px_0_color-mix(in_oklab,var(--primary)_72%,black)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring motion-reduce:transition-none pointer-coarse:h-11">
            <input
              type="radio"
              name={name}
              checked={chosen === theme}
              onChange={() => { if (value === undefined) save(theme); onValueChange?.(theme) }}
              className="absolute inset-0 size-full cursor-pointer appearance-none rounded-md outline-none"
            />
            <Icon aria-hidden className="size-4 shrink-0 stroke-[1.75]" />
            {t[theme]}
          </label>
        )
      })}
    </fieldset>
  )
}
