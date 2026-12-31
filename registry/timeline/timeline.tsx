import { Fragment, type ReactNode } from "react"

import { Avatar } from "@/components/ui/avatar-group"
import { cn } from "@/lib/utils"

const english = {
  today: "Today",
  yesterday: "Yesterday",
  /** Between two days, when a longer time lies between them. The newest is at the top. */
  gap: (days: number) => `${days} days earlier`,
  seen: "You have seen the rest",
  empty: "Nothing has happened yet",
}

export type TimelineEvent = {
  id: string
  /** A date, or text with its offset, such as "2027-01-14T14:05:00Z". */
  at: string | Date
  /** What happened, starting with the verb: "Moved Kestrel to hall B". */
  what: ReactNode
  /** Leave it out when no person did it. */
  who?: { name: string; src?: string }
  /** More about it, such as a note or the old and the new price. */
  detail?: ReactNode
}

export type TimelineProps = {
  /** In any order. The newest is shown first. */
  events: readonly TimelineEvent[]
  /** Decides where one day ends, such as "Europe/Oslo". Use the zone of the workplace or of the reader. */
  timeZone: string
  /** The current time, for "Today" and "Yesterday". Take it on the server, so that both sides agree. */
  now?: string | Date
  /** The last visit of this person. A line separates what is new since then. */
  seenAt?: string | Date
  locale?: string
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

const longGap = 5

/** What happened, when and by whom. Quiet days are not hidden: the line breaks and says how long. */
export function Timeline({ events, timeZone, now, seenAt, locale = "en", messages, className }: TimelineProps) {
  const t = { ...english, ...messages }
  // Swedish writes a date as 2027-01-14. As a number of days, dates can be compared.
  const calendar = new Intl.DateTimeFormat("sv", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" })
  const dayOf = (at: string | Date) => Date.parse(calendar.format(new Date(at))) / 864e5
  const clock = new Intl.DateTimeFormat(locale, { timeZone, hour: "numeric", minute: "2-digit" })
  const today = now === undefined ? null : dayOf(now)

  const sorted = [...events].sort((a, b) => +new Date(b.at) - +new Date(a.at))
  const days: { day: number; events: TimelineEvent[] }[] = []
  for (const event of sorted) {
    const day = dayOf(event.at)
    if (days.at(-1)?.day === day) days.at(-1)!.events.push(event)
    else days.push({ day, events: [event] })
  }
  const unseen = seenAt === undefined ? 0 : sorted.filter((event) => +new Date(event.at) > +new Date(seenAt)).length
  const lastNew = unseen < sorted.length ? sorted[unseen - 1]?.id : undefined

  function dayName(day: number) {
    const date = new Date(day * 864e5)
    const sameYear = today !== null && new Date(today * 864e5).getUTCFullYear() === date.getUTCFullYear()
    const written = new Intl.DateTimeFormat(locale, { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: sameYear ? undefined : "numeric" }).format(date)
    const near = day === today ? t.today : today !== null && day === today - 1 ? t.yesterday : ""
    return near ? <>{near} <span className="font-normal text-muted-foreground">{written}</span></> : written
  }

  if (sorted.length === 0) return <p className={cn("text-[0.9375rem] leading-6 text-muted-foreground", className)}>{t.empty}</p>
  return (
    <div className={cn("w-full min-w-0 text-foreground", className)}>
      {days.map(({ day, events }, index) => {
        const quiet = index > 0 ? days[index - 1]!.day - day : 0
        return (
          <Fragment key={day}>
            {quiet >= longGap && (
              <p className="flex h-14 items-center gap-3 text-sm text-muted-foreground">
                <span aria-hidden className="mx-[calc(1rem-1px)] h-full border-s-2 border-dashed border-input" />
                {t.gap(quiet)}
              </p>
            )}
            <section className={cn(index > 0 && (quiet >= longGap ? "pt-3" : "pt-4"))}>
              <h3 className="text-sm leading-5 font-semibold" suppressHydrationWarning>{dayName(day)}</h3>
              <ol role="list" className="mt-3">
                {events.map((event) => (
                  <Fragment key={event.id}>
                    <li className="group/event relative flex gap-3 pb-5 last:pb-2">
                      {event.id !== lastNew && <span aria-hidden className="absolute start-4 top-9 bottom-1 w-px bg-border group-last/event:hidden" />}
                      <span aria-hidden className="grid size-8 shrink-0 place-items-center">
                        {event.who ? <Avatar name={event.who.name} src={event.who.src} /> : <span className="size-2 rounded-[2px] bg-muted-foreground" />}
                      </span>
                      <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                        <p className="text-[0.9375rem] leading-5 font-medium">{event.what}</p>
                        <p className="mt-0.5 text-sm leading-5 text-muted-foreground">
                          {event.who && <><bdi>{event.who.name}</bdi>, </>}
                          <time dateTime={new Date(event.at).toISOString()} suppressHydrationWarning>{clock.format(new Date(event.at))}</time>
                        </p>
                        {event.detail && <div className="mt-2 border-s-2 border-border ps-3 text-sm leading-5">{event.detail}</div>}
                      </div>
                    </li>
                    {event.id === lastNew && (
                      <li className="flex items-center gap-3 pb-5 text-sm leading-5 font-medium last:pb-2">
                        {t.seen}
                        <span aria-hidden className="h-0.5 min-w-4 flex-1 rounded-full bg-primary" />
                      </li>
                    )}
                  </Fragment>
                ))}
              </ol>
            </section>
          </Fragment>
        )
      })}
    </div>
  )
}
