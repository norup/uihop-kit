"use client"

import { useEffect, useState } from "react"
import { Pause, Play, RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { RankingChart, type RankingChartProps } from "@/components/ui/ranking-chart"
import { cn } from "@/lib/utils"

const english = { play: "Play", pause: "Pause", again: "Play again", period: "Period" }

export type RankingPlayerProps = Omit<RankingChartProps, "rows"> & {
  /** Oldest first. Use the same names in every period. */
  periods: readonly { name: string; rows: RankingChartProps["rows"] }[]
  /** Milliseconds for each period. */
  every?: number
  messages?: Partial<typeof english>
}

/** A ranking over time. Play it to watch who passes whom, or slide to one period. It never starts by itself. */
export function RankingPlayer({ periods, every = 1200, messages, className, ...chart }: RankingPlayerProps) {
  const t = { ...english, ...messages }
  const last = periods.length - 1
  const [chosen, setChosen] = useState(last)
  const [playing, setPlaying] = useState(false)
  const at = Math.min(chosen, last)
  const runs = playing && at < last

  useEffect(() => {
    if (!runs) return
    const timer = setTimeout(() => setChosen(at + 1), every)
    return () => clearTimeout(timer)
  }, [runs, at, every])

  function press() {
    if (!runs && at === last) setChosen(0)
    setPlaying(!runs)
  }
  const now = periods[at]
  return (
    <div className={cn("w-full min-w-0 text-foreground", className)}>
      <RankingChart {...chart} rows={now?.rows ?? []} />
      {now && last > 0 && (
        <div className="mt-3 flex items-center gap-3">
          <Button variant="secondary" size="icon" onClick={press} aria-label={runs ? t.pause : at === last ? t.again : t.play}>
            {runs ? <Pause aria-hidden /> : at === last ? <RotateCcw aria-hidden /> : <Play aria-hidden />}
          </Button>
          <input
            type="range" min={0} max={last} value={at} aria-label={t.period} aria-valuetext={now.name}
            onChange={(event) => { setPlaying(false); setChosen(event.target.valueAsNumber) }}
            className="h-10 min-w-0 flex-1 cursor-pointer rounded-md accent-foreground focus-visible:outline-2 focus-visible:outline-ring"
          />
          {/* As wide as the longest name, so the slider does not move while it plays. */}
          <span aria-hidden className="grid text-end text-sm font-medium tabular-nums">{periods.map((one, i) => <span key={i} className={cn("col-start-1 row-start-1", i !== at && "invisible")}>{one.name}</span>)}</span>
        </div>
      )}
    </div>
  )
}
