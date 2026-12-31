"use client"

import { useId, useState, type ComponentProps, type ReactNode } from "react"
import { Ellipsis } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu"
import { cn } from "@/lib/utils"

export type ListAction = {
  label: string
  /** Return a promise and the row shows that it is working. Throw an Error with a readable message when it failed. */
  onSelect: () => Promise<unknown> | void
  destructive?: boolean
  /** Turns the action off and says why. */
  disabledReason?: string
}

export type ListItemProps = {
  /** The name of the thing. A link or button in here opens it from anywhere on the row. */
  title: ReactNode
  detail?: ReactNode
  /** A picture or an avatar before the text. */
  start?: ReactNode
  /** A status, an amount or one button. It moves under the text when there is no room. */
  end?: ReactNode
  /** Everything else that people can do with it, in a menu at the end. */
  actions?: readonly ListAction[]
  /** The name of the menu button. The title is read after it. */
  actionsLabel?: string
  /** For an action that failed without its own message. */
  failedText?: string
}

export function List({ className, ...props }: ComponentProps<"ul">) {
  return <ul role="list" className={cn("w-full min-w-0 divide-y divide-border text-foreground", className)} {...props} />
}

/** One thing in a list. The whole row opens it, and the other actions wait in one menu that a thumb can hit. */
export function ListItem({ title, detail, start, end, actions = [], actionsLabel = "Actions for", failedText = "That did not work. Nothing was changed." }: ListItemProps) {
  const id = useId()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")

  async function run(action: ListAction) {
    setPending(true)
    setError("")
    try {
      await action.onSelect()
    } catch (reason) {
      setError((reason instanceof Error && reason.message) || failedText)
    } finally {
      setPending(false)
    }
  }

  return (
    <li
      className={cn(
        "relative flex items-start gap-3 py-2.5",
        "has-[[data-list-title]_:is(a,button):hover]:bg-muted/60 has-[[data-list-title]_:focus-visible]:rounded-lg has-[[data-list-title]_:focus-visible]:outline-2 has-[[data-list-title]_:focus-visible]:outline-ring"
      )}
    >
      {start && <div className="shrink-0">{start}</div>}
      <div className="flex min-h-10 min-w-0 flex-1 flex-wrap content-center items-center gap-x-4 gap-y-1.5 [overflow-wrap:anywhere]">
        <div className="min-w-0 flex-[1_1_9rem]">
          <div
            id={`${id}-title`}
            data-list-title
            className="text-[0.9375rem] leading-5 font-medium [&_:is(a,button)]:text-start [&_:is(a,button)]:outline-none [&_:is(a,button)]:after:absolute [&_:is(a,button)]:after:inset-0"
          >
            {title}
          </div>
          {detail && <div className="mt-0.5 text-sm leading-5 text-muted-foreground">{detail}</div>}
          {error && <p role="alert" className="mt-0.5 text-sm leading-5 text-destructive">{error}</p>}
        </div>
        {end && <div className="shrink-0 text-sm tabular-nums [&_:is(a,button)]:relative">{end}</div>}
      </div>
      {actions.length > 0 && (
        <Menu>
          <MenuTrigger
            id={`${id}-menu`}
            aria-label={actionsLabel}
            aria-labelledby={`${id}-menu ${id}-title`}
            render={<Button variant="ghost" size="icon" pending={pending} className="pointer-coarse:size-11" />}
          >
            <Ellipsis aria-hidden />
          </MenuTrigger>
          <MenuContent>
            {actions.map((action) => (
              <MenuItem key={action.label} destructive={action.destructive} disabledReason={action.disabledReason} onClick={() => void run(action)}>
                {action.label}
              </MenuItem>
            ))}
          </MenuContent>
        </Menu>
      )}
    </li>
  )
}
