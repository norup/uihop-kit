"use client"

import { useSyncExternalStore } from "react"

function subscribe(changed: () => void) {
  window.addEventListener("online", changed)
  window.addEventListener("offline", changed)
  return () => {
    window.removeEventListener("online", changed)
    window.removeEventListener("offline", changed)
  }
}

/**
 * What the browser thinks. `false` is certain. `true` only means that some network is there,
 * so combine it with the result of your own requests when you have them.
 */
export function useOnline() {
  return useSyncExternalStore(subscribe, () => navigator.onLine, () => true)
}
