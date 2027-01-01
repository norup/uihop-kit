"use client"

import { useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"

export type StepSlideProps = {
  /** The number of the step. A higher number comes from the end side, a lower one from the start side. */
  step: number
  children: ReactNode
  className?: string
}

/** Steps that come from the side they belong to, so people feel if they go on or back. */
export function StepSlide({ step, children, className }: StepSlideProps) {
  const [last, setLast] = useState({ step, from: "" })
  if (step !== last.step) setLast({ step, from: step > last.step ? "next" : "back" })
  return (
    <div className={cn("overflow-x-clip", className)}>
      <div
        key={step}
        className={cn(
          last.from && "transition-[translate,opacity] duration-250 ease-out motion-reduce:transition-none starting:opacity-0",
          last.from === "next" && "starting:translate-x-8 rtl:starting:-translate-x-8",
          last.from === "back" && "starting:-translate-x-8 rtl:starting:translate-x-8"
        )}
      >
        {children}
      </div>
    </div>
  )
}
