export type SaveState = "idle" | "unsaved" | "saving" | "saved" | "failed"

export type AutosaveSnapshot = {
  status: SaveState
  /** Why the last try failed. */
  error?: string
  /** When the last save finished, on this device. */
  savedAt?: Date
}

/**
 * Saves the newest value a moment after the last change. One save runs at a time.
 * "saved" is only reported when the value that was saved is still the newest one.
 */
export function createAutosave<T>(save: (value: T) => Promise<unknown>, report: (snapshot: AutosaveSnapshot) => void, delay = 800) {
  let current = save
  let value: T
  let version = 0
  let savedVersion = 0
  let sending = false
  let timer: ReturnType<typeof setTimeout> | undefined
  let snapshot: AutosaveSnapshot = { status: "idle" }

  function set(next: Partial<AutosaveSnapshot>) {
    snapshot = { ...snapshot, error: undefined, ...next }
    report(snapshot)
  }

  async function send(): Promise<void> {
    clearTimeout(timer)
    timer = undefined
    if (sending || version === savedVersion) return
    sending = true
    const sent = version
    set({ status: "saving" })
    try {
      await current(value)
      savedVersion = sent
    } catch (error) {
      sending = false
      // Newer text gets its own try, and that try includes everything.
      if (version !== sent) return timer ? set({ status: "unsaved" }) : send()
      return set({ status: "failed", error: error instanceof Error ? error.message : undefined })
    }
    sending = false
    const savedAt = new Date()
    if (version === sent) return set({ status: "saved", savedAt })
    // Something was typed during the save. If its pause is over, it goes at once.
    if (timer) return set({ status: "unsaved", savedAt })
    snapshot = { ...snapshot, savedAt }
    return send()
  }

  return {
    /** Call it with the full new value on every edit. */
    change(next: T) {
      value = next
      version += 1
      clearTimeout(timer)
      timer = setTimeout(() => { timer = undefined; void send() }, delay)
      // A failure stays visible until the next try starts.
      if (!sending && snapshot.status !== "failed") set({ status: "unsaved" })
    },
    /** Saves now: for a retry, for Ctrl+S, or before the page goes away. */
    flush: send,
    /** True while something exists only on this device. */
    pending: () => version !== savedVersion,
    /** Uses a newer save function without losing the state. */
    use(next: (value: T) => Promise<unknown>) { current = next },
  }
}
