"use client"

import { useId, useRef, useState, type ReactNode } from "react"
import { Combobox as Base } from "@base-ui/react/combobox"
import { Check, X } from "lucide-react"

import { cn } from "@/lib/utils"

const english = {
  empty: "No matches. Try another search.",
  remove: (label: string) => `Remove ${label}`,
}

export type Choice = { value: string; label: string; detail?: string; disabled?: boolean }

export type MultiSelectProps = {
  label: ReactNode
  options: readonly Choice[]
  value: readonly Choice[]
  onValueChange: (choices: Choice[]) => void
  /** Sends one entry for each choice with a form. */
  name?: string
  placeholder?: string
  hint?: ReactNode
  /** What is wrong and what to do next. It takes the place of the hint. */
  error?: ReactNode
  disabled?: boolean
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

/** Several choices from a list. The list stays open while people choose, and every choice stays in view. */
export function MultiSelect({ label, options, value, onValueChange, name, placeholder = "Choose", hint, error, disabled, messages, className }: MultiSelectProps) {
  const t = { ...english, ...messages }
  const id = useId()
  const box = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState("")
  const { contains } = Base.useFilter()
  return (
    <div className={cn("min-w-0 text-foreground", disabled && "opacity-60", className)}>
      <label htmlFor={id} className="mb-2 block w-fit text-sm font-medium">{label}</label>
      <Base.Root<Choice, true>
        multiple
        items={options}
        value={value as Choice[]}
        // People search for what they see, so the detail counts too.
        filter={(choice, text) => contains(`${choice.label} ${choice.detail ?? ""}`, text)}
        onValueChange={(next) => { setQuery(""); onValueChange(next) }}
        inputValue={query}
        onInputValueChange={setQuery}
        isItemEqualToValue={(a, b) => a.value === b.value}
        // After a search, a choice would close the list. People often add more than one.
        onOpenChange={(open, details) => { if (!open && details.reason === "item-press") details.cancel() }}
        name={name}
        disabled={disabled}
      >
        <Base.Chips
          ref={box}
          onClick={(event) => { if (event.target === event.currentTarget) input.current?.focus() }}
          className={cn(
            "flex max-h-52 min-h-11 cursor-text flex-wrap items-center gap-1.5 overflow-auto rounded-lg border border-input bg-background p-1.5 hover:border-foreground/60 focus-within:border-ring focus-within:ring-1 focus-within:ring-ring",
            error && "border-destructive focus-within:border-destructive focus-within:ring-destructive"
          )}
        >
          {value.map((choice) => (
            <Base.Chip key={choice.value} aria-label={choice.label} className="inline-flex max-w-full items-stretch rounded-md bg-muted shadow-[0_2px_0_var(--border)] outline-none focus-within:outline-2 focus-within:outline-ring focus:outline-2 focus:outline-ring">
              <span className="flex min-h-7 min-w-0 items-center ps-2.5 text-sm font-medium [overflow-wrap:anywhere] pointer-coarse:min-h-9">
                <bdi>{choice.label}</bdi>
              </span>
              <Base.ChipRemove aria-label={t.remove(choice.label)} className="grid w-8 shrink-0 place-items-center rounded-md outline-none hover:bg-foreground/10 pointer-coarse:w-9">
                <X aria-hidden className="size-3.5" />
              </Base.ChipRemove>
            </Base.Chip>
          ))}
          <Base.Input
            id={id}
            ref={input}
            placeholder={value.length ? undefined : placeholder}
            aria-invalid={error ? true : undefined}
            aria-describedby={hint || error ? `${id}-note` : undefined}
            className="h-7 min-w-10 flex-1 bg-transparent px-1.5 text-base outline-none placeholder:text-muted-foreground sm:pointer-fine:text-sm pointer-coarse:h-9"
          />
        </Base.Chips>
        <Base.Portal>
          <Base.Positioner anchor={box} sideOffset={6} collisionPadding={8} className="z-50 w-(--anchor-width) max-w-(--available-width)">
            <Base.Popup className="flex max-h-[min(21rem,var(--available-height))] flex-col rounded-xl border border-border bg-popover text-popover-foreground shadow-lg">
              <Base.Empty className="px-3 py-4 text-sm text-muted-foreground empty:hidden">{t.empty}</Base.Empty>
              <Base.List className="overflow-y-auto overscroll-contain p-1 empty:p-0">
                {(choice: Choice) => (
                  <Base.Item
                    key={choice.value}
                    value={choice}
                    disabled={choice.disabled}
                    className="group/item flex min-h-11 cursor-default items-center gap-3 rounded-lg px-2.5 py-1.5 text-sm outline-none select-none data-disabled:opacity-50 data-highlighted:bg-accent forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText] forced-colors:data-highlighted:forced-color-adjust-none forced-colors:data-highlighted:[&_span]:text-[HighlightText]"
                  >
                    <span aria-hidden className="grid size-[18px] shrink-0 place-items-center rounded-[5px] border border-input bg-background group-data-selected/item:border-[color-mix(in_oklab,var(--primary)_72%,black)] group-data-selected/item:bg-primary group-data-selected/item:text-primary-foreground forced-colors:bg-[Canvas]!">
                      <Base.ItemIndicator><Check className="size-3.5 stroke-[2.5] forced-colors:text-[CanvasText]" /></Base.ItemIndicator>
                    </span>
                    <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                      {choice.label}
                      {choice.detail && <span className="block text-[13px] text-muted-foreground">{choice.detail}</span>}
                    </span>
                  </Base.Item>
                )}
              </Base.List>
            </Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </Base.Root>
      <div id={`${id}-note`} aria-live="polite" className={cn("text-sm leading-5", (error || hint) && "mt-2", error ? "text-destructive" : "text-muted-foreground")}>{error || hint}</div>
    </div>
  )
}
