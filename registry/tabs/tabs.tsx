"use client"

import type { ComponentProps } from "react"
import { Tabs as Base } from "@base-ui/react/tabs"

import { cn } from "@/lib/utils"

/** Marks the sides where more tabs are hidden, so that the edge can fade. */
function watchEdges(scroller: HTMLDivElement | null) {
  if (!scroller) return
  const update = () => {
    const left = Math.abs(scroller.scrollLeft)
    const rest = scroller.scrollWidth - scroller.clientWidth - left
    const rtl = getComputedStyle(scroller).direction === "rtl"
    scroller.toggleAttribute("data-more-left", (rtl ? rest : left) > 1)
    scroller.toggleAttribute("data-more-right", (rtl ? left : rest) > 1)
  }
  const observer = new ResizeObserver(update)
  observer.observe(scroller)
  if (scroller.firstElementChild) observer.observe(scroller.firstElementChild)
  scroller.addEventListener("scroll", update, { passive: true })
  return () => {
    observer.disconnect()
    scroller.removeEventListener("scroll", update)
  }
}

type Styled<T> = Omit<T, "className"> & { className?: string }

/** Holds the selected tab. Use `defaultValue`, or `value` with `onValueChange`. */
export function Tabs({ className, ...props }: Styled<Omit<ComponentProps<typeof Base.Root>, "orientation">>) {
  return <Base.Root className={cn("w-full min-w-0", className)} {...props} />
}

/** The row of tabs. It scrolls sideways when it does not fit. Give it an `aria-label`. */
export function TabsList({ className, children, ...props }: Styled<ComponentProps<typeof Base.List>>) {
  return (
    <div
      ref={watchEdges}
      className="overflow-x-auto overscroll-x-contain [mask-image:linear-gradient(to_right,transparent,black_var(--fade-left,0px),black_calc(100%_-_var(--fade-right,0px)),transparent)] [scrollbar-width:none] data-more-left:[--fade-left:2.5rem] data-more-right:[--fade-right:2.5rem]"
    >
      <Base.List
        activateOnFocus
        className={cn("relative flex w-max min-w-full gap-1 border-b border-border", className)}
        {...props}
      >
        {children}
        <Base.Indicator className="absolute bottom-0 left-0 h-[3px] w-(--active-tab-width) translate-x-(--active-tab-left) rounded-t-full bg-primary transition-[translate,width] duration-150 ease-out motion-reduce:transition-none" />
      </Base.List>
    </div>
  )
}

export function TabsTab({ className, ...props }: Styled<ComponentProps<typeof Base.Tab>>) {
  return (
    <Base.Tab
      className={cn(
        "flex h-11 shrink-0 scroll-mx-10 items-center gap-2 rounded-lg px-3 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none select-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-active:text-foreground data-disabled:pointer-events-none data-disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export function TabsPanel({ className, ...props }: Styled<ComponentProps<typeof Base.Panel>>) {
  return (
    <Base.Panel
      className={cn("rounded-lg pt-5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
      {...props}
    />
  )
}
