<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Context menu

The actions of a row or card where the person right clicks or holds a finger.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/context-menu-dark.webp">
  <img alt="Context menu, a React component: The actions of a row or card where the person right clicks or holds a finger." src="../../.github/assets/components/context-menu-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/context-menu.json
```

Adds `components/uihop/context-menu.tsx` to your app. Brings along [Menu](../menu). Installs `@base-ui/react@1.10.0`.

## Example

```tsx
"use client"
import { ContextMenu } from "@/components/uihop/context-menu"
import { Button } from "@/components/uihop/button"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/uihop/menu"

export function BoatRow({ onRename }: { onRename: () => void }) {
  const items = <MenuItem onClick={onRename}>Rename</MenuItem>
  return (
    <ContextMenu items={items}>
      <div className="flex items-center justify-between data-popup-open:bg-muted">
        Kestrel
        <Menu>
          <MenuTrigger render={<Button variant="ghost">Actions</Button>} />
          <MenuContent>{items}</MenuContent>
        </Menu>
      </div>
    </ContextMenu>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `ReactNode` |  | Required. MenuItem, MenuLinkItem, MenuGroup and MenuSeparator from our Menu. |
| `children` | `ReactElement` |  | Required. One element, such as a row. While the menu is open it has data-popup-open. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Menu key, Shift F10 | Opens the menu when something inside the element has focus. Mac keyboards have no such key, so there people use the visible button. |
| Arrow up, Arrow down | Moves between items. |
| Enter, Space | Runs the item. |
| Escape | Closes the menu. |

## When to use it

- Rows, cards and files that people work with all day, as a faster way to actions they can already see.

## When not to use it

- As the only way to an action. Many people never right click.
- Text that people want to copy. It replaces the browser's own menu.

## Good to know

- Always put the same items in a visible Menu button. Keep them in one variable, so that they cannot differ.
- Give the element data-popup-open:bg-muted, so that people see what the menu belongs to.
- When an action removes the row, move focus to something that stays.

## Check after installing

- Right click a row and confirm that the menu opens at the pointer.
- Hold a finger on a row for half a second.
- Do every action with the visible button too.

---

[**Try it live**](https://uihop.com/components/context-menu) · [All components](../../README.md#components) · Group: Overlays · Version 0.1.0 · [Source](.)
