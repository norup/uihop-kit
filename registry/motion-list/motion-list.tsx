"use client"

import { useLayoutEffect, useRef, type ComponentProps, type ReactNode } from "react"

import { cn } from "@/lib/utils"

export type MotionListProps<Item> = Omit<ComponentProps<"ul">, "children" | "ref"> & {
  items: readonly Item[]
  /** The identity of an item. It must stay the same when the item moves. */
  getKey: (item: Item) => string
  /** What is inside the `li`. */
  children: (item: Item, index: number) => ReactNode
  /** Classes for each `li`. */
  itemClassName?: string
}

type Place = { node: HTMLLIElement; left: number; top: number; width: number }

/** A list that shows what happened to it: new items appear, removed ones fade, the others move to their new place. */
export function MotionList<Item>({ items, getKey, children, className, itemClassName, ...props }: MotionListProps<Item>) {
  const list = useRef<HTMLUListElement>(null)
  const nodes = useRef(new Map<string, HTMLLIElement>())
  const before = useRef<Map<string, Place> | null>(null)
  const order = items.map(getKey).join("\n")

  useLayoutEffect(() => {
    const now = new Map<string, Place>()
    for (const [key, node] of nodes.current) now.set(key, { node, left: node.offsetLeft, top: node.offsetTop, width: node.offsetWidth })
    const old = before.current
    before.current = now
    if (!old || matchMedia("(prefers-reduced-motion: reduce)").matches) return

    for (const [key, { node, left, top }] of now) {
      const from = old.get(key)
      if (!from) node.animate({ opacity: [0, 1], scale: [0.97, 1] }, { duration: 200, easing: "ease-out" })
      else if (from.left !== left || from.top !== top)
        // Added to a move that still runs, so a quick second change does not make the item jump.
        node.animate({ translate: [`${from.left - left}px ${from.top - top}px`, "0px 0px"] }, { duration: 300, easing: "cubic-bezier(.2,0,0,1)", composite: "add" })
    }
    for (const [key, { node, left, top, width }] of old) {
      if (now.has(key) || node.isConnected) continue
      // React is done with this node. It comes back for a moment as a picture, out of reach.
      node.inert = true
      node.ariaHidden = "true"
      Object.assign(node.style, { position: "absolute", left: `${left}px`, top: `${top}px`, width: `${width}px`, margin: "0", pointerEvents: "none" })
      list.current?.append(node)
      const leave = node.animate({ opacity: [1, 0], scale: [1, 0.97] }, { duration: 160, easing: "ease-out", fill: "forwards" })
      leave.onfinish = leave.oncancel = () => node.remove()
    }
  }, [order])

  return (
    <ul {...props} ref={list} className={cn("relative", className)}>
      {items.map((item, index) => {
        const key = getKey(item)
        return (
          <li key={key} ref={(node) => { if (node) nodes.current.set(key, node); return () => { if (nodes.current.get(key) === node) nodes.current.delete(key) } }} className={itemClassName}>
            {children(item, index)}
          </li>
        )
      })}
    </ul>
  )
}
