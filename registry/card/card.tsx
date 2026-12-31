import { useId, type ReactNode } from "react"

import { cn } from "@/lib/utils"

export type CardProps = {
  /** The name of the thing. A link or button in here opens it from anywhere on the card. */
  title: ReactNode
  /** One line that tells it apart from the others. */
  detail?: ReactNode
  /** A status or a number at the end of the title row. */
  end?: ReactNode
  /** What a person needs to decide if this is the one. */
  children?: ReactNode
  /** Buttons for this thing. They work on their own when the whole card opens it. */
  actions?: ReactNode
  /** Level of the heading, so that it fits under yours. */
  level?: 2 | 3 | 4
  className?: string
}

/** One thing that people can recognise, open or act on. */
export function Card({ title, detail, end, children, actions, level = 3, className }: CardProps) {
  const id = useId()
  const Heading = `h${level}` as const
  return (
    <article
      aria-labelledby={id}
      className={cn(
        "relative flex w-full min-w-0 flex-col rounded-xl border border-border bg-card p-4 text-[0.9375rem] leading-6 text-card-foreground",
        "has-[[data-card-title]_:is(a,button):hover]:border-foreground/40 has-[[data-card-title]_:focus-visible]:outline-2 has-[[data-card-title]_:focus-visible]:outline-offset-2 has-[[data-card-title]_:focus-visible]:outline-ring",
        className
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
        <div className="min-w-0 flex-[1_1_9rem] [overflow-wrap:anywhere]">
          <Heading
            id={id}
            data-card-title
            className="font-semibold tracking-[-0.015em] [&_:is(a,button)]:text-start [&_:is(a,button)]:outline-none [&_:is(a,button)]:after:absolute [&_:is(a,button)]:after:inset-0 [&_:is(a,button)]:after:rounded-xl"
          >
            {title}
          </Heading>
          {detail && <p className="text-sm leading-5 text-muted-foreground">{detail}</p>}
        </div>
        {end}
      </div>
      {children && <div className="mt-3 min-w-0 [overflow-wrap:anywhere]">{children}</div>}
      {/* At the bottom, so buttons line up when cards stand side by side. */}
      {actions && <div className="mt-auto flex flex-wrap gap-2 pt-4 [&>*]:relative">{actions}</div>}
    </article>
  )
}
