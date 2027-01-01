<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Drawer

Details beside the page on wide screens and a bottom sheet on phones. Asks before it closes with unsaved changes.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/drawer-dark.webp">
  <img alt="Drawer, a React component: Details beside the page on wide screens and a bottom sheet on phones. Asks before it closes with unsaved changes." src="../../.github/assets/components/drawer-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/drawer.json
```

Adds `components/uihop/drawer.tsx` to your app. Brings along [Button](../button). Installs `@base-ui/react@1.10.0`, `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { useRef, useState } from "react"
import { Button } from "@/components/uihop/button"
import { Drawer, DrawerBody, DrawerContent, DrawerFooter, type DrawerActions } from "@/components/uihop/drawer"
import { Field } from "@/components/uihop/field"
import { Input } from "@/components/uihop/input"

type Boat = { id: string; name: string; owner: string }

export function Boats({ boats, save }: { boats: Boat[]; save: (id: string, owner: string) => Promise<void> }) {
  const drawer = useRef<DrawerActions>(null)
  const [boat, setBoat] = useState<Boat | null>(null)
  const [open, setOpen] = useState(false)
  const [unsaved, setUnsaved] = useState(false)
  const close = () => { setUnsaved(false); setOpen(false) }
  return (
    <>
      {boats.map((next) => (
        <button key={next.id} type="button" onClick={() => drawer.current?.leave(() => { setUnsaved(false); setBoat(next); setOpen(true) })}>{next.name}</button>
      ))}
      <Drawer open={open} onOpenChange={(next) => (next ? setOpen(true) : close())} unsaved={unsaved} actions={drawer}>
        <DrawerContent title={boat?.name ?? "Boat"}>
          <form key={boat?.id} className="contents" onChange={() => setUnsaved(true)} action={async (data) => { if (boat) await save(boat.id, String(data.get("owner"))); close() }}>
            <DrawerBody><Field label="Owner"><Input name="owner" defaultValue={boat?.owner} /></Field></DrawerBody>
            <DrawerFooter><Button type="submit">Save</Button></DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
    </>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `Drawer: open, onOpenChange` | `boolean, (open, details) => void` |  | Control the drawer yourself. onOpenChange is not called while the drawer asks about unsaved changes. |
| `Drawer: unsaved` | `boolean` | `false` | Set it while there are changes to lose. Every way of closing then asks first, and so does the browser before a reload. |
| `Drawer: actions` | `Ref<{ close, leave }>` |  | `leave(then)` runs `then` at once, or after "Discard changes". Use it to show another record in the same drawer. |
| `Drawer: modal` | `boolean` |  | By default the page stays usable beside the drawer from 640px up, and is covered on phones. |
| `Drawer: messages` | `object` |  | Replaces the words of the close button and of the question. |
| `DrawerTrigger, DrawerClose: render` | `ReactElement` |  | Your button. |
| `DrawerContent: title` | `ReactNode` |  | Required. Shown at the top and read as the name of the drawer. |
| `DrawerContent: description` | `ReactNode` |  | A short fact under the title. |
| `DrawerContent: size` | `"sm" \| "md" \| "lg"` | `"md"` | Width from 640px up. |
| `DrawerContent: initialFocus, finalFocus` | `RefObject \| boolean \| function` |  | Where focus goes on opening and on closing. The defaults are the drawer itself, so its name is read, and the element that opened it. |
| `DrawerBody` | `div props` |  | The part that scrolls. |
| `DrawerFooter` | `div props` |  | Actions, always visible, also above an on-screen keyboard. The question about unsaved changes takes its place. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Escape | Closes the drawer and returns focus. With unsaved changes it asks, and a second Escape goes back to editing. |
| Tab, Shift+Tab | Moves through the drawer. From 640px up it can also leave to the page. |

## When to use it

- Looking at or editing one record while the list stays in view.
- Going through several records one after another.

## When not to use it

- A short question or a confirmation. Use a dialog.
- Long work with many sections. Use a page with its own address.

## Good to know

- For a form, wrap DrawerBody and DrawerFooter in one <form className="contents"> so that the body still scrolls.
- Set `unsaved` back to false after a save and when the drawer closes. The drawer does not know what your form contains.
- Closing by setting `open` to false yourself does not ask. Call actions.close() if it should.
- When the drawer goes through several rows, pass finalFocus so that focus returns to the last one.
- It covers the edge of the page and does not push it. Leave room there if the content must stay visible.
- A link inside the app does not ask about unsaved changes. Guard it with leave().
- The example also uses the button, field and input items.

## Check after installing

- Type in a field, press Escape and confirm that the question appears and nothing is lost.
- Choose Discard changes and confirm that the drawer closes and focus returns.
- Fill the body with long content and confirm that the header and footer stay visible.
- At 1100px wide, confirm that the page beside the drawer can still be used.
- At 375px wide, swipe the sheet down and confirm that it closes.

---

[**Try it live**](https://uihop.com/components/drawer) · [All components](../../README.md#components) · Group: Overlays · Version 0.1.0 · [Source](.)
