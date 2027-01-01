<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Save status

Tells if the text is safe: a key that is up while something is not saved and down when it is. Comes with a hook that saves while people type.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/save-status-dark.webp">
  <img alt="Save status, a React component: Tells if the text is safe: a key that is up while something is not saved and down when it is. Comes with a hook that saves while people type." src="../../.github/assets/components/save-status-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/save-status.json
```

Adds `components/uihop/save-status.tsx`, `hooks/use-autosave.ts`, `lib/autosave.ts` to your app. Brings along [Button](../button). Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { useState } from "react"
import { SaveStatus } from "@/components/uihop/save-status"
import { useAutosave } from "@/hooks/use-autosave"

export function Notes({ start, save }: { start: string; save: (text: string) => Promise<void> }) {
  const [text, setText] = useState(start)
  const { status, error, savedAt, change, retry } = useAutosave(save)
  return (
    <>
      <SaveStatus status={status} error={error} savedAt={savedAt} onRetry={retry} />
      <textarea aria-label="Notes" value={text} onChange={(event) => { setText(event.target.value); change(event.target.value) }} />
    </>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `status` | `"idle" \| "unsaved" \| "saving" \| "saved" \| "failed"` |  | The real state. Set saved only after the server confirmed the newest value. |
| `error` | `ReactNode` |  | After a failure: why, and what happens to the text. |
| `savedAt` | `Date` |  | The last successful save. Shown after a failure, so people know how old the stored version is. |
| `onRetry` | `() => Promise<unknown> \| void` |  | Shows the Try again button after a failure. |
| `locale` | `string` | `"en"` | For the time. |
| `messages` | `Partial<{ unsaved, saving, saved, failed, retry, lastSaved }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |
| `useAutosave(save, { delay })` | `{ status, error, savedAt, change, retry }` | `delay 800` | Call change with the full new value on every edit. save gets the newest value and must throw when it was not stored. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Enter or Space | Tries again, when the button has focus. After a success focus stays on the status. |

## When to use it

- A form or a text saves by itself.
- A form has a Save button and people may leave without pressing it.

## When not to use it

- One action failed, such as sending. Use a toast.
- The person has no connection for longer. Add offline-bar.

## Good to know

- Never set status to saved before the server answered.
- useAutosave runs one save at a time. An edit during a save is sent after it, and saved appears only when the newest edit is stored.
- useAutosave asks before the tab closes while something is not saved, saves when the tab is hidden, and tries again when the connection returns. Do not add these again.
- Use one useAutosave for each record. Give the component a key with the record id, so text never goes to another record.
- Put it below the text, or anywhere it can grow. After a failure it needs a second line.
- A save that is faster than 400 ms does not show Saving. Do not add your own delay.

## Check after installing

- Slow the network down, type during a save and confirm that Saved appears only after the last words are stored.
- Turn the network off, type, turn it on again and confirm that the text is saved without a click.
- Type and close the tab at once. The browser must ask first.

---

[**Try it live**](https://uihop.com/components/save-status) · [All components](../../README.md#components) · Group: Feedback · Version 0.1.0 · [Source](.)
