<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Toast

Short messages in the corner, with an optional action. Errors stay until they are dismissed.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/toast-dark.webp">
  <img alt="Toast, a React component: Short messages in the corner, with an optional action. Errors stay until they are dismissed." src="../../.github/assets/components/toast-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/toast.json
```

Adds `components/uihop/toast.tsx` to your app. Installs `@base-ui/react@1.10.0`, `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { Button } from "@/components/uihop/button"
import { toast } from "@/components/uihop/toast"

// Once, around the app: <ToastProvider>{children}</ToastProvider>
export function ArchiveButton({ archive, restore }: { archive: () => Promise<void>; restore: () => void }) {
  async function run() {
    try {
      await archive()
      toast({ title: "Kestrel is archived", tone: "positive", action: { label: "Undo", onClick: restore } })
    } catch {
      toast({ title: "Kestrel was not archived", description: "Check the connection and try again.", tone: "error" })
    }
  }
  return <Button onClick={run}>Archive</Button>
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `ToastProvider: limit` | `number` | `3` | Messages visible at once. Older ones wait and come back. |
| `ToastProvider: dismissLabel` | `string` | `"Dismiss"` | Accessible name of the corner button. |
| `toast: title` | `string` |  | Required. What happened. |
| `toast: description` | `ReactNode` |  | What to do next, or a detail. |
| `toast: tone` | `"neutral" \| "positive" \| "error"` | `"neutral"` | Positive and error add an icon. An error has no time limit. |
| `toast: action` | `{ label: string; onClick: () => void }` |  | One button. The message closes when it is used. |
| `toast: duration` | `number` | `5000, 10000 with an action, 0 for errors` | Milliseconds on screen, 0 for no limit. |
| `dismissToast` | `(id: string) => void` |  | Closes a message by the id that toast returned. |

## Keyboard

| Keys | What happens |
| --- | --- |
| F6 | Moves focus to the messages, and back again. |
| Tab | Moves between the messages, their actions and their close buttons. |

## When to use it

- Confirming something that finished, with a way to undo it.
- An error that happened away from where the person is looking.

## When not to use it

- A mistake in a form field. Show it at the field.
- A decision that blocks the work. Use a dialog.

## Good to know

- Render ToastProvider once, near the root. Without it, toast() shows nothing.
- Call toast from events or after requests, never while rendering or on the server.
- Time stops while the pointer or focus is on a message.
- If the pressed button disappears, move focus first, for example to a heading.
- The example also uses the button item.

## Check after installing

- Trigger an error and confirm that it is still there after ten seconds.
- Press F6 and reach the action with Tab.
- Use the action and confirm that the message closes.

---

[**Try it live**](https://uihop.com/components/toast) · [All components](../../README.md#components) · Group: Overlays · Version 0.1.0 · [Source](.)
