import { CopyButton } from "@/components/ui/copy-button"
import { cn } from "@/lib/utils"

const english = {
  copy: "Copy",
  /** Read aloud before the code, because a coloured line says nothing to a screen reader. */
  marked: (lines: string) => `Marked lines: ${lines}`,
}

export type CodeBlockProps = {
  /** Plain text. It is shown and copied exactly as it is. */
  code: string
  /** The file name, or where to run it, such as "Terminal". */
  title: string
  /** The lines to look at, counted from 1. */
  marked?: readonly number[]
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

/** Code to read and take. Marked lines stand out like lines under a marker pen. */
export function CodeBlock({ code, title, marked = [], messages, className }: CodeBlockProps) {
  const t = { ...english, ...messages }
  const lines = code.replace(/\r?\n$/, "").split(/\r?\n/)
  return (
    <figure className={cn("w-full min-w-0 overflow-hidden rounded-xl border border-border bg-card text-card-foreground", className)}>
      <figcaption className="flex items-center gap-3 border-b border-border py-1.5 ps-4 pe-1.5">
        <span className="min-w-0 flex-1 text-[0.8125rem] leading-5 font-medium [overflow-wrap:anywhere]">{title}</span>
        <CopyButton value={code} label={t.copy} variant="ghost" />
      </figcaption>
      {marked.length > 0 && <p className="sr-only">{t.marked(marked.join(", "))}</p>}
      {/* Focusable, so that the arrow keys can move long lines. Code reads left to right in every language. */}
      <pre tabIndex={0} role="region" aria-label={title} dir="ltr" className="overflow-x-auto py-3 text-left font-mono text-[0.8125rem] leading-6 outline-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
        <code className="block w-fit min-w-full">
          {lines.map((line, index) => {
            const Line = marked.includes(index + 1) ? "mark" : "span"
            return (
              <Line key={index} className={cn("block border-l-4 border-transparent bg-transparent pr-4 pl-3 text-inherit", Line === "mark" && "border-primary bg-primary/15")}>
                {line + "\n"}
              </Line>
            )
          })}
        </code>
      </pre>
    </figure>
  )
}
