"use client"

import type { MouseEvent } from "react"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"

type Shared = { label: string; className?: string }

export type TagProps = Shared &
  (
    | {
        /** Shows a remove button after the label. */
        onRemove?: () => void
        /** The name of that button. */
        removeLabel?: (label: string) => string
        pressed?: never
        onPressedChange?: never
      }
    | {
        /** Makes the tag a filter. A pressed one stays down. */
        pressed: boolean
        onPressedChange: (pressed: boolean) => void
        onRemove?: never
        removeLabel?: never
      }
  )

const focus = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

/** A word that people gave to a thing. Plain, removable, or a key that filters. */
export function Tag({ label, className, pressed, onPressedChange, onRemove, removeLabel = (name) => `Remove ${name}` }: TagProps) {
  if (onPressedChange)
    return (
      <button
        type="button"
        aria-pressed={pressed}
        onClick={() => onPressedChange(!pressed)}
        className={cn(
          "mb-[3px] inline-flex min-h-8 max-w-full items-center rounded-md border px-2.5 py-1 text-left text-sm leading-5 font-medium select-none [overflow-wrap:anywhere] pointer-coarse:min-h-10",
          "transition-[translate,box-shadow] duration-100 motion-reduce:transition-none",
          pressed
            ? "translate-y-[2px] border-transparent bg-primary text-primary-foreground shadow-[0_1px_0_color-mix(in_oklab,var(--primary)_72%,black)]"
            : "border-input bg-background text-foreground shadow-[0_3px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] hover:border-foreground/60 active:translate-y-[2px] active:shadow-[0_1px_0_color-mix(in_oklab,var(--input)_55%,var(--background))]",
          focus,
          className
        )}
      >
        <bdi>{label}</bdi>
      </button>
    )

  function remove(event: MouseEvent<HTMLButtonElement>) {
    // This button is about to go. The focus moves to a neighbour, so a keyboard user can continue.
    const all = [...(event.currentTarget.closest("ul, ol, [role=group]")?.querySelectorAll<HTMLElement>("[data-tag-remove]") ?? [])]
    const at = all.indexOf(event.currentTarget)
    ;(all[at + 1] ?? all[at - 1])?.focus()
    onRemove?.()
  }
  return (
    <span className={cn("inline-flex max-w-full items-stretch rounded-md bg-muted text-sm leading-5 font-medium text-foreground", className)}>
      <bdi className={cn("min-w-0 py-1 ps-2.5 [overflow-wrap:anywhere]", onRemove ? "pe-0.5 pointer-coarse:py-2" : "pe-2.5")}>{label}</bdi>
      {onRemove && (
        <button
          type="button"
          data-tag-remove
          aria-label={removeLabel(label)}
          onClick={remove}
          className={cn("grid w-7 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-foreground/10 hover:text-foreground pointer-coarse:w-10", focus)}
        >
          <X aria-hidden className="size-3.5" />
        </button>
      )}
    </span>
  )
}
