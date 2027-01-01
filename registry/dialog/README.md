<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Dialog

A dialog with a fixed header and footer around a scrolling body. On phones it becomes a bottom sheet.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/dialog-dark.webp">
  <img alt="Dialog, a React component: A dialog with a fixed header and footer around a scrolling body. On phones it becomes a bottom sheet." src="../../.github/assets/components/dialog-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/dialog.json
```

Adds `components/uihop/dialog.tsx` to your app. Installs `@base-ui/react@1.10.0`, `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { Button } from "@/components/uihop/button"
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogTrigger } from "@/components/uihop/dialog"

export function RemoveBoat({ onRemove }: { onRemove: () => void }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary">Remove boat</Button>} />
      <DialogContent size="sm" title="Remove Kestrel?" description="Her work orders are removed too.">
        <DialogFooter>
          <DialogClose render={<Button variant="secondary">Keep her</Button>} />
          <DialogClose render={<Button variant="destructive" onClick={onRemove}>Remove</Button>} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `Dialog: open, onOpenChange` | `boolean, (open) => void` |  | Control the dialog yourself, for example to close it after a request succeeds. |
| `DialogTrigger: render` | `ReactElement` |  | Your button. It opens the dialog and gets focus back. |
| `DialogContent: title` | `ReactNode` |  | Required. Shown at the top and read as the name of the dialog. |
| `DialogContent: description` | `ReactNode` |  | One or two sentences under the title, linked for screen readers. |
| `DialogContent: size` | `"sm" \| "md" \| "lg"` | `"md"` | Largest width from 640px up. Below that the sheet is full width. |
| `DialogContent: initialFocus, finalFocus` | `RefObject \| boolean \| function` |  | Where focus goes on opening and on closing. The defaults are the first control in the content and the element that opened the dialog. |
| `DialogContent: closeLabel` | `string` | `"Close"` | Accessible name of the corner button. |
| `DialogBody` | `div props` |  | The part that scrolls. |
| `DialogFooter` | `div props` |  | Actions, always visible. Put the main action last. |
| `DialogClose: render` | `ReactElement` |  | A button that closes the dialog. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Escape | Closes the dialog and returns focus. |
| Tab, Shift+Tab | Moves through the controls inside and stays inside. |

## When to use it

- A short task that must be finished or cancelled before going on.
- Confirming something that cannot be undone.

## When not to use it

- Long or multi-step work. Use a page.
- A message that needs no answer. Use a toast.

## Good to know

- For a form, wrap DialogBody and DialogFooter in one <form className="contents"> so that the body still scrolls.
- If the element that opened the dialog is removed, pass finalFocus and send focus to something that still exists.
- To open it from a menu item, control `open` and place Dialog outside the menu.
- The example also uses the button item.

## Check after installing

- Open it with the keyboard, press Escape and confirm that focus returns to the button.
- Fill the body with long content and confirm that the header and footer stay visible.
- Open it at 375px wide and confirm that it sits at the bottom of the screen.

---

[**Try it live**](https://uihop.com/components/dialog) · [All components](../../README.md#components) · Group: Overlays · Version 0.1.0 · [Source](.)
