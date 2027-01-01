<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Tree

Items inside items. What is inside loads when it is opened, and a failed load can be tried again in its place.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/tree-dark.webp">
  <img alt="Tree, a React component: Items inside items. What is inside loads when it is opened, and a failed load can be tried again in its place." src="../../.github/assets/components/tree-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/tree.json
```

Adds `components/uihop/tree.tsx` to your app. Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"

import { useState } from "react"

import { Tree, type TreeItem } from "@/components/uihop/tree"

const items: TreeItem[] = [
  { id: "contract", label: "Contract" },
  { id: "invoices", label: "Invoices", hasItems: true },
]

export function Documents({ load }: { load: (id: string) => Promise<TreeItem[]> }) {
  const [selected, setSelected] = useState<string>()
  return <Tree label="Documents" items={items} load={(item) => load(item.id)} selected={selected} onSelect={(item) => setSelected(item.id)} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | Required. Names the tree for screen readers. |
| `items` | `TreeItem[]` |  | Required. { id, label, icon?, detail?, items?, hasItems? }. Every id is unique in the whole tree. |
| `load` | `(item: TreeItem) => Promise<TreeItem[]>` |  | Gets what is inside an item with hasItems, the first time it opens. Throw to show Try again. |
| `selected` | `string` |  | The id of the chosen item. |
| `onSelect` | `(item: TreeItem) => void` |  | Called for every item, also for one that opens. Ignore those that people cannot choose. |
| `defaultOpen` | `string[]` |  | The ids that start open. Their items must already be in items. |
| `messages` | `object` |  | Replace any text, for example to translate it. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Arrow up, Arrow down | Moves between the visible items. |
| Arrow right | Opens the item, then goes to the first one inside. |
| Arrow left | Closes the item, or goes to the one above it. |
| Enter, Space | Chooses the item and opens or closes it. On a failed part, tries again. |
| Home, End | Goes to the first or last item. |
| A letter | Goes to the next item that starts with it. |

## When to use it

- Folders, departments, parts of a machine: things that people know by their place.

## When not to use it

- One level. Use a list.
- The pages of an app. Use Sidebar.
- Hundreds of items in one place. Offer a search.

## Good to know

- Set items to [] for an empty item. Set hasItems, without items, for one that must load.
- Loaded items are kept until the tree is removed. To load everything again, give the tree a new key.
- Check on your server who may see each part. An item that is only hidden is still in the page.
- Do not put buttons inside an item. Show the actions for the chosen item next to the tree.

## Check after installing

- Do everything with the arrow keys and Enter.
- Make load fail, press Enter on Try again, and confirm that focus is on the first loaded item.
- Close the parent of the chosen item and confirm that it is tinted.

---

[**Try it live**](https://uihop.com/components/tree) · [All components](../../README.md#components) · Group: Data display · Version 0.1.0 · [Source](.)
