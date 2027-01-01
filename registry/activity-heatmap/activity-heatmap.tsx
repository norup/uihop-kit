"use client"

import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react"

import { cn } from "@/lib/utils"
import { fillDays, monthStarts, type ActivityDay } from "./heatmap-days"

const english = { missing: "No data", empty: "No data yet", date: "Date" }

export type ActivityHeatmapProps = {
  /** What is counted, such as "Boats lifted per day". */
  label: string
  /** The range goes from the earliest to the latest date. Up to a year. */
  days: readonly ActivityDay[]
  /** 0 is Sunday, 1 is Monday. */
  firstDay?: number
  format?: Intl.NumberFormatOptions
  locale?: string
  messages?: Partial<typeof english>
  className?: string
}

/** Activity by day. The more happened, the more of the square is filled, so it reads without colour too. */
export function ActivityHeatmap({ label, days: given, firstDay = 1, format, locale = "en", messages, className }: ActivityHeatmapProps) {
  const t = { ...english, ...messages }
  const grid = useRef<HTMLDivElement>(null)
  const [picked, setPicked] = useState<number | null>(null)

  const days = useMemo(() => fillDays(given, firstDay), [given, firstDay])
  const months = monthStarts(days)
  const most = Math.max(0, ...days.map((one) => one.value ?? 0))
  const at = Math.min(picked ?? days.length - 1, days.length - 1)
  const chosen = days[at]

  const numbers = new Intl.NumberFormat(locale, format)
  const date = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" })
  // Node and Safari do not always shorten a month alike (Sept, Sep), so the places that show a date allow a difference.
  const long = date({ weekday: "short", day: "numeric", month: "short", year: "numeric" })
  const month = date({ month: "short" })
  const weekday = date({ weekday: "short" })
  const write = (value: number | null) => (value === null ? t.missing : numbers.format(value))

  function point(event: PointerEvent) {
    const cell = (event.target as Element).closest<HTMLElement>("[data-day]")
    if (cell) setPicked(Number(cell.dataset.day))
  }
  function step(event: KeyboardEvent) {
    const cells = grid.current?.querySelectorAll<HTMLElement>("[data-day]")
    // On a wide screen a week is a column, on a phone it is a row. The arrows follow what is seen.
    const inRows = !!cells?.[1] && cells[0]!.offsetTop === cells[1].offsetTop || (cells?.[2] && cells[1]!.offsetTop === cells[2].offsetTop)
    const [across, down] = inRows ? [1, 7] : [7, 1]
    const move = { ArrowLeft: -across, ArrowRight: across, ArrowUp: -down, ArrowDown: down }[event.key]
    if (!move) return
    event.preventDefault()
    if (days[at + move]) setPicked(at + move)
  }

  if (!chosen) return (
    <div className={cn("w-full min-w-0 text-sm text-foreground", className)}>
      <p className="pb-3 leading-5 text-muted-foreground">{label}</p>
      <div className="rounded-xl bg-muted/60 px-4 py-10 text-center text-foreground/75">{t.empty}</div>
    </div>
  )
  return (
    <figure className={cn("@container w-full min-w-0 text-foreground", className)}>
      <figcaption className="text-sm leading-5 text-muted-foreground">{label}</figcaption>
      <p aria-hidden className="mt-1 flex flex-wrap items-baseline gap-x-2">
        <span className={cn("text-2xl leading-8 font-semibold tracking-[-0.03em]", chosen.value === null && "text-muted-foreground")}>{write(chosen.value)}</span>
        <span className="text-sm" suppressHydrationWarning>{long.format(chosen.time)}</span>
      </p>

      {/* Time runs from left to right in every language here, as in the line chart. */}
      <div dir="ltr" className="group/plot relative mt-4 text-xs leading-4 text-muted-foreground">
        <div
          ref={grid}
          aria-hidden
          onPointerDown={point}
          onPointerMove={(event) => { if (event.pointerType === "mouse") point(event) }}
          onPointerLeave={(event) => { if (event.pointerType === "mouse") setPicked(null) }}
          style={{ "--weeks": days.at(-1)!.week + 1 } as CSSProperties}
          className="grid grid-cols-[auto_repeat(7,minmax(0,1fr))] @lg:grid-cols-[auto_repeat(var(--weeks),minmax(0,1.75rem))] @lg:justify-start"
        >
          {Array.from({ length: 7 }, (_, i) => (
            <Place key={i} week={-1} weekday={i} className={cn("overflow-hidden text-center @lg:relative @lg:overflow-visible @lg:h-0 @lg:self-center @lg:pe-2 @lg:text-start", i % 2 && "@lg:invisible")}>
              <span className="@lg:relative @lg:-top-2" suppressHydrationWarning>{weekday.format((i + firstDay + 3) * 86_400_000)}</span>
            </Place>
          ))}
          {months.map((one) => (
            <Place key={one.date} week={one.week} weekday={-1} className="h-0 self-center pe-2 whitespace-nowrap @lg:h-5 @lg:w-0 @lg:self-auto @lg:ps-0.5">
              <span className="relative -top-2 @lg:top-0" suppressHydrationWarning>{month.format(one.time)}</span>
            </Place>
          ))}
          {days.map((one, i) => (
            <Place key={one.date} week={one.week} weekday={one.weekday} day={i} className="h-6 p-0.5 @lg:aspect-square @lg:h-auto @lg:p-[clamp(1px,6%,2px)]">
              <Box value={one.value} most={most} className={cn("size-full", i === at && "outline-2 outline-foreground group-has-focus-visible/plot:outline-offset-2")} />
            </Place>
          ))}
        </div>
        <input
          suppressHydrationWarning
          type="range"
          className="sr-only top-0 left-0"
          aria-label={label}
          min={0}
          max={days.length - 1}
          value={at}
          aria-valuetext={`${long.format(chosen.time)}: ${write(chosen.value)}`}
          onKeyDown={step}
          onChange={(event) => setPicked(event.target.valueAsNumber)}
        />
      </div>

      <div aria-hidden className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem] leading-5 text-muted-foreground tabular-nums">
        {[...new Set([0, Math.ceil(most / 4), Math.ceil(most / 2), most])].map((value) => <span key={value} className="flex items-center gap-1.5"><Box value={value} most={most} className="size-5" />{numbers.format(value)}</span>)}
        {days.some((one) => one.value === null) && <span className="flex items-center gap-1.5"><Box value={null} most={most} className="size-5" />{t.missing}</span>}
      </div>
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <thead><tr><th scope="col">{t.date}</th><th scope="col">{label}</th></tr></thead>
          <tbody>{days.map((one) => <tr key={one.date}><th scope="row" suppressHydrationWarning>{long.format(one.time)}</th><td>{write(one.value)}</td></tr>)}</tbody>
        </table>
      </div>
    </figure>
  )
}

/** A week is a row in a narrow space and a column in a wide one. */
function Place({ week, weekday, day, className, children }: { week: number; weekday: number; day?: number; className: string; children: React.ReactNode }) {
  return (
    <div data-day={day} style={{ "--week": week + 2, "--day": weekday + 2 } as CSSProperties} className={cn("[grid-area:var(--week)/var(--day)] @lg:[grid-area:var(--day)/var(--week)]", className)}>
      {children}
    </div>
  )
}

/** An empty box is zero. A dash without a box is a day we know nothing about. */
function Box({ value, most, className }: { value: number | null; most: number; className: string }) {
  if (value === null) return <span className={cn("grid place-items-center rounded-[3px] bg-muted", className)}><span className="h-px w-1/3 max-w-2 bg-input" /></span>
  return (
    <span className={cn("[container-type:size] grid place-items-center rounded-[3px] shadow-[inset_0_0_0_1px_var(--border)]", className)}>
      {/* The area grows with the value. */}
      {value > 0 && <span style={{ width: `max(3px, ${Math.sqrt(value / most) * 100}cqmin)` }} className="aspect-square rounded-[2px] bg-primary forced-colors:bg-[Highlight] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_60%,var(--foreground))]" />}
    </span>
  )
}
