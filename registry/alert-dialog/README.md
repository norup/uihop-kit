<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Alert dialog

For something that cannot be undone. Says exactly what is lost, can ask to type a name, and stays open until the action has worked or failed.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/alert-dialog-dark.webp">
  <img alt="Alert dialog, a React component: For something that cannot be undone. Says exactly what is lost, can ask to type a name, and stays open until the action has worked or failed." src="../../.github/assets/components/alert-dialog-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/alert-dialog.json
```

Adds `components/uihop/alert-dialog.tsx` to your app. Brings along [Button](../button). Installs `@base-ui/react@1.10.0`, `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { AlertDialog } from "@/components/uihop/alert-dialog"
import { Button } from "@/components/uihop/button"

type Boat = { name: string; workOrders: number; photos: number }

export function DeleteBoat({ boat, remove }: { boat: Boat; remove: () => Promise<void> }) {
  return (
    <AlertDialog
      trigger={<Button variant="secondary">Delete boat</Button>}
      title={`Delete ${boat.name}?`}
      description="You cannot undo this."
      loses={[`${boat.workOrders} work orders`, `${boat.photos} photos`]}
      keeps={["Invoices, in your accounts"]}
      confirmText={boat.name}
      action={`Delete ${boat.name}`}
      onConfirm={remove}
    />
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `trigger` | `ReactElement` |  | Your button. Leave it out when you control `open`. |
| `open, onOpenChange` | `boolean, (open) => void` |  | Control it yourself, for example to open it from a menu item. |
| `title` | `ReactNode` |  | Required. Name the thing, such as "Delete Kestrel?". |
| `description` | `ReactNode` |  | One sentence under the title. |
| `loses` | `ReactNode[]` |  | Exactly what is lost, one line each. Use real numbers. |
| `keeps` | `ReactNode[]` |  | What stays, if people may fear for it. |
| `confirmText` | `string` |  | Must be typed before the action works. Capitals, extra spaces and curly quotes do not matter. |
| `action` | `ReactNode` |  | Required. The result in words, such as "Delete Kestrel". |
| `onConfirm` | `() => unknown` |  | Required. The dialog waits for the promise and then closes. Throw an Error to show its message and allow another try. |
| `finalFocus` | `RefObject \| boolean \| function` |  | Where focus goes after closing. |
| `messages` | `object` |  | Replaces any built-in text, for example to translate it. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab, Shift+Tab | Moves through the controls and stays inside. |
| Enter | On opening it is on Cancel, or in the empty text field, so it never confirms by accident. In the text field it confirms once the text matches. |
| Escape | Cancels and returns focus. Does nothing while the action runs. |

## When to use it

- Deleting something for good, or for everyone.
- An action that starts at once and cannot be stopped.

## When not to use it

- Something that can be undone. Do it at once and offer Undo in a toast.
- A form or a choice. Use a dialog.

## Good to know

- Use confirmText only for the largest losses, such as a whole workspace. If every small thing asks for it, people stop reading.
- Check permission and what is deleted again on the server.
- An error should say what happened to the data, for example "Nothing was deleted". Say it only if you know it.
- If the element that opened it is deleted, pass finalFocus and send focus to something that still exists.
- To open it from a menu item, control `open` and place AlertDialog outside the menu.
- The example also uses the button item.

## Check after installing

- Open it with the keyboard, press Enter and confirm that nothing is deleted.
- With confirmText, confirm that the action works only after the text matches.
- While the action runs, press Escape and confirm that the dialog stays open.
- Make onConfirm reject and confirm that the message is shown, the typed text stays and a second try works.

---

[**Try it live**](https://uihop.com/components/alert-dialog) · [All components](../../README.md#components) · Group: Overlays · Version 0.1.0 · [Source](.)
