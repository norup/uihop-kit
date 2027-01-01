<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Popover

A few extra controls next to the button they belong to. Fits near every screen edge and does not lose a half-filled form.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/popover-dark.webp">
  <img alt="Popover, a React component: A few extra controls next to the button they belong to. Fits near every screen edge and does not lose a half-filled form." src="../../.github/assets/components/popover-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/popover.json
```

Adds `components/uihop/popover.tsx` to your app. Installs `@base-ui/react@1.10.0`.

## Example

```tsx
"use client"
import { useState } from "react"
import { Button } from "@/components/uihop/button"
import { Field } from "@/components/uihop/field"
import { Input } from "@/components/uihop/input"
import { Popover, PopoverClose, PopoverContent, PopoverFooter, PopoverTrigger } from "@/components/uihop/popover"

export function BerthNote({ note, save }: { note: string; save: (note: string) => Promise<void> }) {
  const [open, setOpen] = useState(false)
  const [unsaved, setUnsaved] = useState(false)
  return (
    <Popover open={open} onOpenChange={(next) => { setOpen(next); setUnsaved(false) }} unsaved={unsaved}>
      <PopoverTrigger render={<Button variant="secondary">Note</Button>} />
      <PopoverContent title="Note for the berth">
        <form onChange={() => setUnsaved(true)} action={async (data) => { await save(String(data.get("note"))); setUnsaved(false); setOpen(false) }}>
          <Field label="Note"><Input name="note" defaultValue={note} /></Field>
          <PopoverFooter>
            <PopoverClose render={<Button variant="ghost" size="sm">Cancel</Button>} />
            <Button type="submit" size="sm">Save</Button>
          </PopoverFooter>
        </form>
      </PopoverContent>
    </Popover>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `Popover: open, onOpenChange` | `boolean, (open, details) => void` |  | Control it yourself, for example to close it after a save. |
| `Popover: unsaved` | `boolean` | `false` | While it is set, a click outside does not close the popover. Escape and PopoverClose do. |
| `PopoverTrigger, PopoverClose: render` | `ReactElement` |  | Your button. |
| `PopoverContent: title` | `ReactNode` |  | Required. The name of the popover. |
| `PopoverContent: hideTitle` | `boolean` | `false` | Hides the title when the button already says the same. Screen readers still read it. |
| `PopoverContent: description` | `ReactNode` |  | One sentence under the title. |
| `PopoverContent: side, align, sideOffset` | `side, "start" \| "center" \| "end", number` | `"bottom", "center", 10` | Where it opens if there is room. Near an edge it moves or turns. |
| `PopoverContent: initialFocus, finalFocus` | `RefObject \| boolean \| function` |  | Where focus goes on opening and on closing. |
| `PopoverContent: closeLabel` | `string` | `"Close"` | The last button inside. It is seen only when the keyboard reaches it. |
| `PopoverContent: className` | `string` |  | Changes the width, which is 20rem. |
| `PopoverFooter` | `div props` |  | Actions of a form. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Enter, Space on the button | Opens the popover and moves focus inside. |
| Escape | Closes it and returns focus to the button. |
| Tab, Shift+Tab | Moves through the controls, then on to the page. |

## When to use it

- Two to five small controls that belong to one button, such as filters.
- Changing one value where it is shown.

## When not to use it

- A list of actions. Use a menu.
- A longer form or something that needs full attention. Use a dialog or a drawer.
- A short explanation. Use a tooltip or write it on the page.

## Good to know

- Set `unsaved` back to false after a save and when the popover closes. The popover does not know what your form contains.
- Keep it open while a request runs and after it fails, so that the typed value stays. Close it yourself after success.
- The content is removed when it closes, so a form starts again with its default values.
- Do not open a second popover from inside. Menus and selects inside are fine.
- The example also uses the button, field and input items.

## Check after installing

- Open it with the keyboard, press Escape and confirm that focus returns to the button.
- Type in the form, click outside and confirm that it stays open with the text.
- Put the button in each corner of the screen and confirm that the whole panel is visible.
- Make the window 300px high and confirm that the content scrolls inside.

---

[**Try it live**](https://uihop.com/components/popover) · [All components](../../README.md#components) · Group: Overlays · Version 0.1.0 · [Source](.)
