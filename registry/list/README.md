<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# List

Rows with a title, a detail and actions. The whole row opens, and the other actions wait in one menu that a thumb can hit.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/list-dark.webp">
  <img alt="List, a React component: Rows with a title, a detail and actions. The whole row opens, and the other actions wait in one menu that a thumb can hit." src="../../.github/assets/components/list-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/list.json
```

Adds `components/uihop/list.tsx` to your app. Brings along [Button](../button), [Menu](../menu). Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"

import { List, ListItem } from "@/components/uihop/list"

export function Boats({ archive }: { archive: (id: string) => Promise<void> }) {
  return (
    <List aria-label="Boats">
      <ListItem
        title={<a href="/boats/kestrel">Kestrel</a>}
        detail="Hall B, place 4"
        actions={[{ label: "Archive", onSelect: () => archive("kestrel") }]}
      />
    </List>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `List: ...props` | `ComponentProps<"ul">` |  | Give it an aria-label or aria-labelledby. |
| `title` | `ReactNode` |  | Required. A link or button in here opens the thing from anywhere on the row. |
| `detail` | `ReactNode` |  | A quieter line under the title. |
| `start` | `ReactNode` |  | A picture or an avatar. |
| `end` | `ReactNode` |  | A status, an amount or one button. It moves under the text when there is no room. |
| `actions` | `{ label, onSelect, destructive?, disabledReason? }[]` |  | The menu. A promise from onSelect shows that the row is working, and a thrown Error shows its message in the row. |
| `actionsLabel` | `string` | `"Actions for"` | The name of the menu button. The title is read after it. |
| `failedText` | `string` |  | For an action that failed without its own message. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Move between the title link, buttons and the menu. |
| Enter, Space | Open the thing or the menu. |
| Up, Down | Move in the menu. |

## When to use it

- Things that people look through, open and act on, also on a phone.

## When not to use it

- Comparing several columns. Use table or data-table.
- Names and values of one thing. Use details-list.

## Good to know

- Put your router link in title. Do not wrap the row in a link.
- An action that cannot be undone needs alert-dialog, or undo-bar after it.
- When an action removes the row, move the focus to the list heading.
- For no rows, show empty-state in place of the list.

## Check after installing

- At 320px, open a row and its menu with a thumb. Nothing is cut off.
- Make an action fail. The message is in that row and the row is unchanged.

---

[**Try it live**](https://uihop.com/components/list) · [All components](../../README.md#components) · Group: Data display · Version 0.1.0 · [Source](.)
