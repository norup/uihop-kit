<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Menu

A list of actions behind a button, with icons, a destructive style and disabled items that say why.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/menu-dark.webp">
  <img alt="Menu, a React component: A list of actions behind a button, with icons, a destructive style and disabled items that say why." src="../../.github/assets/components/menu-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/menu.json
```

Adds `components/uihop/menu.tsx` to your app. Installs `@base-ui/react@1.10.0`.

## Example

```tsx
"use client"
import { Ellipsis, Pencil, Trash2 } from "lucide-react"

import { Button } from "@/components/uihop/button"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/uihop/menu"

export function BoatMenu({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <Menu>
      <MenuTrigger render={<Button variant="ghost" size="sm" aria-label="Actions for Kestrel"><Ellipsis className="size-4" /></Button>} />
      <MenuContent>
        <MenuItem icon={<Pencil />} onClick={onEdit}>Edit</MenuItem>
        <MenuItem disabledReason="Invoice 2041 is not paid yet.">Hand over to owner</MenuItem>
        <MenuSeparator />
        <MenuItem icon={<Trash2 />} destructive onClick={onDelete}>Delete</MenuItem>
      </MenuContent>
    </Menu>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `MenuTrigger: render` | `ReactElement` |  | Your button. An icon button needs an aria-label. |
| `MenuContent: side, align, sideOffset` | `string, string, number` | `"bottom", "end", 6` | Position next to the button. It moves by itself when there is no room. |
| `MenuItem: icon` | `ReactNode` |  | A 16px icon before the text. |
| `MenuItem: destructive` | `boolean` | `false` | Red text, for actions that remove something. |
| `MenuItem: disabledReason` | `string` |  | Turns the item off and shows this text under it. |
| `MenuItem: onClick` | `(event) => void` |  | Runs the action. The menu closes unless closeOnClick is false. |
| `MenuItem: label` | `string` |  | Text used for finding the item by typing, when it differs from the visible text. |
| `MenuLinkItem: href, render` | `string, ReactElement` |  | An item that goes to a page. Pass your router link with render. |
| `MenuGroup: label` | `ReactNode` |  | Required. A heading for related items. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Enter, Space, Arrow down | Opens the menu from its button. |
| Arrow up, Arrow down | Moves between items, including disabled ones. |
| Home, End | Goes to the first or last item. |
| A letter | Goes to the next item that starts with it. |
| Enter, Space | Runs the item. |
| Escape | Closes the menu and returns focus to the button. |

## When to use it

- Less frequent actions for one row or object.
- Putting a destructive action one step away.

## When not to use it

- Choosing a value in a form. Use a select.
- One or two actions that fit on the screen as buttons.

## Good to know

- Prefer disabledReason over disabled, so that people learn what to do.
- Name the object in the trigger label: "Actions for Kestrel", not "More".
- The example also uses the button item and lucide-react icons.

## Check after installing

- Open it with Enter and move with the arrow keys.
- Type the first letter of an item and confirm that it is highlighted.
- Move to a disabled item and confirm that its reason is read.

---

[**Try it live**](https://uihop.com/components/menu) · [All components](../../README.md#components) · Group: Overlays · Version 0.1.0 · [Source](.)
