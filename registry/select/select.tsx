"use client"

import { useEffect, useRef, useState, type ComponentProps } from "react"
import { Select as BaseSelect } from "@base-ui/react/select"
import { Check, ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"

export type SelectOption = {
  value: string
  label: string
  /** A second line in the list. It is not shown in the closed control. */
  description?: string
  disabled?: boolean
}

export type SelectProps = Omit<ComponentProps<"button">, "value" | "defaultValue" | "children" | "name" | "type" | "form"> & {
  options: readonly SelectOption[]
  /** Sends the chosen value with a form. */
  name?: string
  /** The chosen value when you control it. `null` means nothing is chosen. */
  value?: string | null
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  required?: boolean
}

/** One choice from a short list. Extra props go to the button that opens it. */
export function Select({ options, name, value, defaultValue, onValueChange, placeholder = "Choose", required, disabled, className, ...props }: SelectProps) {
  const [own, setOwn] = useState<string | null>(defaultValue ?? null)
  const input = useRef<HTMLInputElement>(null)

  // A form reset only restores native inputs, so go back to the first value here.
  useEffect(() => {
    const form = input.current?.form
    const reset = () => setOwn(defaultValue ?? null)
    form?.addEventListener("reset", reset)
    return () => form?.removeEventListener("reset", reset)
  }, [defaultValue])

  return (
    <BaseSelect.Root
      items={options}
      name={name}
      value={value === undefined ? own : value}
      onValueChange={(next) => {
        if (next === null) return
        setOwn(next)
        onValueChange?.(next)
      }}
      required={required}
      disabled={disabled}
      inputRef={input}
    >
      <BaseSelect.Trigger
        {...props}
        className={cn(
          "flex h-10 w-full min-w-0 items-center justify-between gap-2 rounded-lg border border-input bg-background px-3 text-start text-base text-foreground transition-colors duration-100 outline-none select-none sm:pointer-fine:text-sm pointer-coarse:h-11",
          "hover:border-foreground/60 focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring data-popup-open:border-ring data-popup-open:ring-1 data-popup-open:ring-ring",
          "aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive",
          "data-disabled:pointer-events-none data-disabled:bg-muted data-disabled:opacity-60",
          className
        )}
      >
        <BaseSelect.Value placeholder={placeholder} className="min-w-0 truncate data-placeholder:text-muted-foreground" />
        <BaseSelect.Icon className="shrink-0 text-muted-foreground transition-transform duration-150 data-popup-open:rotate-180 motion-reduce:transition-none">
          <ChevronDown aria-hidden className="size-4 stroke-[1.75]" />
        </BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner alignItemWithTrigger={false} sideOffset={6} collisionPadding={8} className="z-50 outline-none">
          <BaseSelect.Popup className="max-h-[min(22rem,var(--available-height))] w-max max-w-(--available-width) min-w-(--anchor-width) origin-(--transform-origin) overflow-y-auto overscroll-contain rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg transition duration-100 outline-none data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none">
            <BaseSelect.List>
              {options.map((option) => (
                <BaseSelect.Item
                  key={option.value}
                  value={option.value}
                  label={option.label}
                  disabled={option.disabled}
                  className="flex min-h-9 cursor-default scroll-my-1.5 items-center gap-3 rounded-lg px-2.5 py-2 text-sm outline-none select-none data-disabled:text-muted-foreground data-highlighted:bg-accent data-highlighted:text-accent-foreground forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText] forced-colors:data-highlighted:forced-color-adjust-none forced-colors:data-highlighted:[&_span]:text-[HighlightText] pointer-coarse:min-h-11"
                >
                  <span className="min-w-0 flex-1">
                    <BaseSelect.ItemText className="block">{option.label}</BaseSelect.ItemText>
                    {option.description && <span className="mt-0.5 block text-[13px] leading-[1.125rem] text-muted-foreground">{option.description}</span>}
                  </span>
                  {/* The box keeps its width, so labels do not move when the choice changes. */}
                  <span className="grid size-4 shrink-0 place-items-center">
                    <BaseSelect.ItemIndicator>
                      <Check aria-hidden className="size-4 stroke-2" />
                    </BaseSelect.ItemIndicator>
                  </span>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  )
}
