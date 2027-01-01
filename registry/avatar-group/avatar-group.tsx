"use client"

import type { ComponentProps } from "react"
import { Avatar as Base } from "@base-ui/react/avatar"

import { cn } from "@/lib/utils"

const sizes = { sm: "size-6 text-[9px]", md: "size-8 text-[11px]", lg: "size-10 text-[13px]" }
const counts = { sm: "h-6 min-w-6 text-[9px]", md: "h-8 min-w-8 text-[11px]", lg: "h-10 min-w-10 text-[13px]" }
const overlaps = { sm: "-ms-1", md: "-ms-1", lg: "-ms-1.5" }

/* Solid mixes of the theme colours. Overlapping circles must not show through each other. */
const tones = [
  "bg-[color-mix(in_oklab,var(--foreground)_8%,var(--background))] text-foreground",
  "bg-[color-mix(in_oklab,var(--primary)_22%,var(--background))] text-foreground",
  "bg-[color-mix(in_oklab,var(--foreground)_18%,var(--background))] text-foreground",
  "bg-[color-mix(in_oklab,var(--primary)_36%,var(--background))] text-foreground",
  "bg-[color-mix(in_oklab,var(--foreground)_30%,var(--background))] text-foreground",
]

/** The same name always gets the same tone, on the server and in the browser. */
function toneOf(name: string) {
  let sum = 0
  for (const char of name) sum = (sum * 33 + (char.codePointAt(0) ?? 0)) % 9973
  return tones[sum % tones.length]
}

function initialsOf(name: string) {
  const words = (name.split("@")[0] ?? "").split(/[\s._-]+/).filter(Boolean)
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words
  return picked.map((word) => Array.from(word ?? "")[0]).join("").toUpperCase() || "?"
}

export type AvatarProps = Omit<ComponentProps<"span">, "children"> & {
  /** Full name, or an email address when there is no name yet. */
  name: string
  src?: string
  size?: keyof typeof sizes
  /** Someone who has not joined yet: a dashed ring and no fill. */
  invited?: boolean
}

/** One person. Shows initials until the image has loaded, or when it fails. */
export function Avatar({ name, src, size = "md", invited = false, className, ...props }: AvatarProps) {
  return (
    <Base.Root
      role="img"
      aria-label={invited ? `${name}, invited` : name}
      className={cn(
        "inline-grid shrink-0 place-items-center overflow-hidden rounded-full font-medium select-none",
        sizes[size],
        invited ? "border border-dashed border-muted-foreground bg-background text-muted-foreground" : toneOf(name),
        className
      )}
      {...props}
    >
      {src && <Base.Image src={src} alt="" className={cn("size-full object-cover", invited && "opacity-60")} />}
      <Base.Fallback>{initialsOf(name)}</Base.Fallback>
    </Base.Root>
  )
}

export type AvatarPerson = Pick<AvatarProps, "name" | "src" | "invited"> & { id?: string }

export type AvatarGroupProps = Omit<ComponentProps<"ul">, "children"> & {
  people: AvatarPerson[]
  /** How many people to show before the count. */
  max?: number
  /** Everyone in the group, when `people` holds only some of them. */
  total?: number
  size?: keyof typeof sizes
}

/** Overlapping avatars, then a count for the rest. */
export function AvatarGroup({
  people,
  max = 4,
  total = people.length,
  size = "md",
  className,
  ...props
}: AvatarGroupProps) {
  // A count of one takes the space of the person it hides, so show the person.
  const shown = people.slice(0, total === max + 1 ? max + 1 : max)
  const rest = Math.max(0, total - shown.length)
  const hidden = people.slice(shown.length).map((person) => person.name)
  const item = "flex rounded-full ring-2 ring-background"
  return (
    <ul role="list" className={cn("isolate flex items-center", className)} {...props}>
      {shown.map((person, index) => (
        <li key={person.id ?? `${person.name}-${index}`} className={cn(item, index > 0 && overlaps[size])}>
          <Avatar name={person.name} src={person.src} invited={person.invited} size={size} />
        </li>
      ))}
      {rest > 0 && (
        <li className={cn(item, shown.length > 0 && overlaps[size])}>
          <span
            title={hidden.join(", ") || undefined}
            className={cn(
              "grid place-items-center rounded-full bg-muted px-1.5 font-medium text-foreground tabular-nums",
              counts[size]
            )}
          >
            <span aria-hidden dir="ltr">+{rest}</span>
            <span className="sr-only">
              {`${rest} more${hidden.length > 0 ? `: ${hidden.join(", ")}` : ""}`}
            </span>
          </span>
        </li>
      )}
    </ul>
  )
}
