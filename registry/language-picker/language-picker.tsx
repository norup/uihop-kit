"use client"

import { Select } from "@base-ui/react/select"
import { Check, ChevronDown, Languages } from "lucide-react"

import { cn } from "@/lib/utils"

export type Language = {
  /** Language tag, such as "de" or "pt-BR". Screen readers use it to pronounce the name. */
  code: string
  /** In the language itself: "Deutsch", not "German". */
  name: string
  /** In the language of the page: "German". For people who set it up for someone else. */
  here?: string
}

export type LanguagePickerProps = {
  languages: readonly Language[]
  /** The code of the current language. */
  value: string
  onValueChange: (code: string) => void
  /** Read by screen readers. Translate it with the page. */
  label?: string
  className?: string
}

/** Everyone finds their own language, even when they cannot read the page. */
export function LanguagePicker({ languages, value, onValueChange, label = "Language", className }: LanguagePickerProps) {
  const current = languages.find((language) => language.code === value)
  return (
    <Select.Root value={value} onValueChange={(code) => { if (code && code !== value) onValueChange(code) }} items={languages.map(({ code, name }) => ({ value: code, label: name }))}>
      <Select.Trigger
        aria-label={label}
        className={cn("inline-flex h-10 max-w-full min-w-0 items-center gap-2 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none select-none hover:border-foreground/60 focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring data-popup-open:border-ring data-popup-open:ring-1 data-popup-open:ring-ring pointer-coarse:h-11", className)}
      >
        <Languages aria-hidden className="size-4 shrink-0 stroke-[1.75]" />
        <bdi lang={current?.code} className="min-w-0 truncate">{current?.name ?? value}</bdi>
        <ChevronDown aria-hidden className="size-4 shrink-0 stroke-[1.75] text-muted-foreground" />
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner alignItemWithTrigger={false} align="start" sideOffset={6} collisionPadding={8} className="z-50 outline-none">
          <Select.Popup className="max-h-[min(24rem,var(--available-height))] max-w-(--available-width) min-w-[max(13rem,var(--anchor-width))] overflow-y-auto overscroll-contain rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg outline-none">
            <Select.List>
              {languages.map(({ code, name, here }) => (
                <Select.Item key={code} value={code} label={name} className="flex min-h-10 cursor-default items-center gap-3 rounded-lg px-2.5 py-1.5 text-sm leading-5 outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText] forced-colors:data-highlighted:forced-color-adjust-none forced-colors:data-highlighted:[&_span]:text-[HighlightText] pointer-coarse:min-h-11">
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <Select.ItemText className="block font-medium"><bdi lang={code}>{name}</bdi></Select.ItemText>
                    {here && here !== name && <span className="block text-[0.8125rem] text-muted-foreground">{here}</span>}
                  </span>
                  <span className="grid size-4 shrink-0 place-items-center"><Select.ItemIndicator><Check aria-hidden className="size-4 stroke-2" /></Select.ItemIndicator></span>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  )
}
