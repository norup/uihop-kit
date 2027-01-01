"use client"

import { Combobox as Base } from "@base-ui/react/combobox"
import { Check, ChevronsUpDown, Search } from "lucide-react"
import { useId } from "react"
import { cn } from "@/lib/utils"

export type Choice = { value: string; label: string; detail?: string; disabled?: boolean }
export type ComboboxProps = {
  label: string
  options: readonly Choice[]
  value: Choice | null
  onValueChange: (choice: Choice | null) => void
  /** Supply filtered results yourself when using this callback. */
  onSearch?: (query: string) => void
  loading?: boolean
  empty?: string
  placeholder?: string
  disabled?: boolean
  name?: string
  className?: string
}

/** Search lives in the popup. Closing it never replaces a chosen value with plain text. */
export function Combobox({ label, options, value, onValueChange, onSearch, loading, empty = "No matches. Try another search.", placeholder = "Choose", disabled, name, className }: ComboboxProps) {
  const id = useId()
  return (
    <div className={cn("min-w-0 text-foreground", className)}>
      <span id={id} className="mb-2 block text-sm font-medium">{label}</span>
      <Base.Root<Choice> items={loading ? [] : options} value={value} name={name} disabled={disabled}
        isItemEqualToValue={(a, b) => a.value === b.value}
        onValueChange={onValueChange} onInputValueChange={onSearch} filter={onSearch ? null : undefined}>
        <Base.Trigger aria-labelledby={id + " " + id + "-value"}
          className="flex h-11 w-full items-center justify-between gap-2 rounded-lg border border-input bg-background px-3 text-start text-sm outline-none focus-visible:outline-hidden hover:border-foreground/60 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50">
          <span id={id + "-value"} className={cn("truncate", !value && "text-muted-foreground")}>{value?.label ?? placeholder}</span>
          <ChevronsUpDown aria-hidden className="size-4 shrink-0" />
        </Base.Trigger>
        <Base.Portal>
          <Base.Positioner sideOffset={6} collisionPadding={8} className="z-50 w-(--anchor-width) max-w-(--available-width)">
            <Base.Popup className="flex max-h-[min(21rem,var(--available-height))] flex-col rounded-xl border bg-popover text-popover-foreground shadow-lg">
              <div className="flex items-center gap-2 border-b px-3">
                <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                <Base.Input aria-label={`Search ${label}`} placeholder="Search" className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground sm:pointer-fine:text-sm" />
              </div>
              <Base.Empty className="px-3 py-4 text-sm text-muted-foreground empty:hidden">{loading ? "Searching…" : empty}</Base.Empty>
              <Base.List className="overflow-y-auto overscroll-contain p-1 empty:p-0">
                {(item: Choice) => (
                  <Base.Item key={item.value} value={item} disabled={item.disabled}
                    className="flex min-h-11 cursor-default items-center gap-2 rounded-lg px-2 py-1.5 text-sm outline-none select-none data-disabled:opacity-50 data-highlighted:bg-accent forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText] forced-colors:data-highlighted:forced-color-adjust-none forced-colors:data-highlighted:[&_span]:text-[HighlightText]">
                    <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{item.label}
                      {item.detail && <span className="block text-[13px] text-muted-foreground">{item.detail}</span>}
                    </span>
                    <Base.ItemIndicator><Check aria-hidden className="size-4" /></Base.ItemIndicator>
                  </Base.Item>
                )}
              </Base.List>
            </Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </Base.Root>
    </div>
  )
}
