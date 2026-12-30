"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { createAutosave, type AutosaveSnapshot } from "@/lib/autosave"

/**
 * Saves while the person types. Give the result to `SaveStatus`.
 * `save` gets the full newest value and must throw when it was not stored.
 */
export function useAutosave<T>(save: (value: T) => Promise<unknown>, { delay = 800 }: { delay?: number } = {}) {
  const [snapshot, setSnapshot] = useState<AutosaveSnapshot>({ status: "idle" })
  const [saver] = useState(() => createAutosave(save, setSnapshot, delay))
  const failed = useRef(false)
  useEffect(() => {
    saver.use(save)
    failed.current = snapshot.status === "failed"
  })

  useEffect(() => {
    const leave = (event: BeforeUnloadEvent) => { if (saver.pending()) event.preventDefault() }
    const hide = () => { if (document.visibilityState === "hidden") void saver.flush() }
    const online = () => { if (failed.current) void saver.flush() }
    window.addEventListener("beforeunload", leave)
    document.addEventListener("visibilitychange", hide)
    window.addEventListener("online", online)
    return () => {
      window.removeEventListener("beforeunload", leave)
      document.removeEventListener("visibilitychange", hide)
      window.removeEventListener("online", online)
      // Another page of the app opens: the last words still go out.
      void saver.flush()
    }
  }, [saver])

  const change = useCallback((value: T) => saver.change(value), [saver])
  const retry = useCallback(() => saver.flush(), [saver])
  return { ...snapshot, change, retry }
}
