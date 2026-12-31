import { Avatar as Person, type AvatarProps as PersonProps } from "@/components/ui/avatar-group"
import { cn } from "@/lib/utils"

export type AvatarProps = PersonProps & {
  /** A company is square and shows its whole logo. A person is round and fills the circle. */
  kind?: "person" | "company"
}

/** "Morning Tide GmbH" and "Morning Tide" are the same company to a reader. */
const legalForm = /[\s,]+(gmbh|ag|kg|ltd|limited|llc|inc|plc|as|ab|oy|bv|sa|srl|sarl)\.?$/i

/** One person or company. Initials stand in until the picture has loaded, and stay when it is missing. */
export function Avatar({ kind = "person", name, size = "md", className, ...props }: AvatarProps) {
  if (kind === "person") return <Person name={name} size={size} className={className} {...props} />
  return (
    <Person
      name={name.trim().replace(legalForm, "").split(/\s+/).slice(0, 2).join(" ")}
      size={size}
      aria-label={name}
      className={cn(size === "sm" ? "rounded-[5px]" : "rounded-lg", props.src && "border border-border [&_img]:bg-white [&_img]:object-contain", className)}
      {...props}
    />
  )
}
