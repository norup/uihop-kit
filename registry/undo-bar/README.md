<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Undo bar

Time to change your mind. The Undo key sinks as the time runs out and waits while someone is near it. Undoes several changes in a row.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/undo-bar-dark.webp">
  <img alt="Undo bar, a React component: Time to change your mind. The Undo key sinks as the time runs out and waits while someone is near it. Undoes several changes in a row." src="../../.github/assets/components/undo-bar-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/undo-bar.json
```

Adds `components/uihop/undo-bar.tsx` to your app. Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { useState } from "react"
import { UndoBar } from "@/components/uihop/undo-bar"

type Archived = { id: string; label: string }

export function ArchiveUndo({ archived, restore, clear }: { archived: Archived[]; restore: (id: string) => Promise<void>; clear: () => void }) {
  return (
    <UndoBar
      className="fixed inset-x-4 bottom-4 z-50 mx-auto w-auto max-w-md"
      entries={archived}
      onUndo={(entry) => restore(entry.id)}
      onKeep={clear}
    />
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `entries` | `{ id, label }[]` |  | What can still be undone, oldest first. An empty list hides the bar. Each id must be new, also when the same thing is archived twice. |
| `onUndo` | `(entry) => Promise<unknown> \| void` |  | Reverses one entry and removes it from entries. Throw an Error with a readable message when it did not work. |
| `onKeep` | `(entries) => void` |  | The time is over, or the bar was closed. Empty entries here. This is the moment for work that cannot be reversed. |
| `seconds` | `number` | `10` | The time after the newest entry. Another entry gives all of them the full time again. |
| `shortcut` | `boolean` | `false` | Ctrl+Z or Cmd+Z undoes too, except while typing in a field. |
| `messages` | `Partial<{ undo, retry, undone, earlier, failed, close }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the visible bar. Use it to fix the bar to the screen. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Enter or Space | Undoes the newest change. The focus stays, so the next press undoes the one before. |
| Escape | Returns focus to where it was. The time goes on. |
| Ctrl+Z or Cmd+Z | Undoes the newest change, when shortcut is on. |

## When to use it

- An action is easy to reverse and people do it often, such as archiving, moving or removing from a list.

## When not to use it

- The action cannot be reversed, such as a payment. Ask before it with a dialog.
- Something only needs to be reported. Use a toast.

## Good to know

- Remove the entry from entries in the same step as the undo, before the promise resolves.
- The time stops during hover, focus, a hidden tab, a running undo and after a failed undo. Do not add your own timer.
- If you delay the real deletion until onKeep, run it also when the page closes, or store it on the server at once and reverse it in onUndo. The second way is safer.
- Render it once for a page and keep it mounted. Screen readers hear new entries from it.

## Check after installing

- Archive three items, press Undo three times and confirm that they return in reverse order.
- Keep the pointer on the bar for longer than the time and confirm that it stays.
- Make the undo fail and confirm that the bar stays and offers another try.

---

[**Try it live**](https://uihop.com/components/undo-bar) · [All components](../../README.md#components) · Group: Feedback · Version 0.1.0 · [Source](.)
