import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

const english = {
  name: "name",
  email: "email",
  phone: "phone",
  address: "address",
  account: "account",
  other: "private",
  /** Screen readers hear this in place of the bar. */
  hidden: (kind: string) => `${kind} hidden`,
}

export type PrivateKind = Exclude<keyof typeof english, "hidden">
/** Leave the value out on your server and send only its kind. What reaches the browser is not private any more. */
export type PrivatePart = { hidden: PrivateKind }

export type PrivateTextProps = Omit<ComponentProps<"span">, "children"> & {
  /** Plain text, or pieces of text with hidden parts between them. */
  text: string | readonly (string | PrivatePart)[]
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
}

/** Text in which personal data is covered. Each bar says what kind of thing is under it, so the sentence still makes sense. */
export function PrivateText({ text, messages, className, ...props }: PrivateTextProps) {
  const words = { ...english, ...messages }
  return (
    <span dir="auto" className={cn("[overflow-wrap:anywhere]", className)} {...props}>
      {typeof text === "string" ? text : text.map((part, index) =>
        typeof part === "string" ? part : (
          <span key={index} data-hidden={part.hidden} className="mx-px inline-block max-w-full rounded-[3px] bg-foreground px-1.5 align-baseline text-[0.8em] leading-[1.45] font-medium text-background">
            <span aria-hidden>{words[part.hidden]}</span>
            <span className="sr-only">{words.hidden(words[part.hidden])}</span>
          </span>
        )
      )}
    </span>
  )
}
