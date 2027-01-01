"use client"

import { useEffect, useRef, type ComponentProps } from "react"

export type RevealProps = Omit<ComponentProps<"div">, "ref"> & {
  /** Milliseconds to wait, for things that arrive one after another. Keep the sum under 200. */
  delay?: number
}

/** Its content rises into place the first time it is scrolled into view. Without JavaScript it is simply there. */
export function Reveal({ delay = 0, ...props }: RevealProps) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = box.current
    if (!node || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let first = true
    const watch = new IntersectionObserver(([entry]) => {
      // What is visible at the start stays still. It must not disappear under somebody's eyes.
      if (entry?.isIntersecting) {
        watch.disconnect()
        if (!first) node.animate({ opacity: [0, 1], translate: ["0 16px", "0 0"] }, { duration: 400, delay, easing: "cubic-bezier(.2,0,0,1)", fill: "backwards" })
      }
      first = false
    })
    watch.observe(node)
    return () => watch.disconnect()
  }, [delay])
  return <div {...props} ref={box} />
}
