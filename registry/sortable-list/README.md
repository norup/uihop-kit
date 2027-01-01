<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Sortable list

Put rows in order by dragging, tapping or with the keyboard. An order that was not saved goes back and says so.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/sortable-list-dark.webp">
  <img alt="Sortable list, a React component: Put rows in order by dragging, tapping or with the keyboard. An order that was not saved goes back and says so." src="../../.github/assets/components/sortable-list-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/sortable-list.json
```

Adds `components/uihop/sortable-list.tsx` to your app. Brings along [Button](../button). Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { useState } from "react"
import { SortableList } from "@/components/uihop/sortable-list"

export function WorkOrder({ jobs, saveOrder }: { jobs: { id: string; label: string }[]; saveOrder: (ids: string[]) => Promise<void> }) {
  const [items, setItems] = useState(jobs)
  return (
    <SortableList
      label="Work order"
      items={items}
      onReorder={async (next) => {
        await saveOrder(next.map((job) => job.id))
        setItems(next)
      }}
    />
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | Names the list for screen readers. |
| `items` | `{ id: string; label: string }[]` |  | The saved order. Add your own fields when you use children. |
| `onReorder` | `(items: T[]) => Promise<unknown> \| void` |  | Save the new order, then update items. Throw when it was not saved: the list goes back and offers another try. |
| `children` | `(item: T) => ReactNode` |  | What a row shows. The default is the label. |
| `messages` | `object` |  | Replace any built-in text, for example to translate it. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Space or Enter on the handle | Pick the row up, or put it down. |
| Arrow up, Arrow down, Home, End | Move the picked up row. |
| Escape | Put the row back where it was. |
| Tab | Leave the row. It is put down where it is. |

## When to use it

- The order means something: priority, steps, a queue.

## When not to use it

- Sorting by a value such as name or date. Let the table sort.
- Moving things between several lists.

## Good to know

- Update items before the promise of onReorder resolves, or the list shows the old order for a moment.
- Moves made during a save are sent together in one next call. onReorder always gets the complete list.
- Check on your server that the person may change the order and that every id belongs to the list.
- Do not put the handle in your own row content. The list adds it.

## Check after installing

- Drag a row by its handle with the mouse. The numbers stay and the rows move.
- On a phone, swipe over the rows. The page scrolls. Drag the handle and the row moves.
- Press Space on a handle, press Arrow down twice, then Space. The focus is still on that handle.
- Tap a handle without dragging and move the row with the two buttons.
- Let onReorder throw. The old order returns, a message appears, and Try again sends the new order once more.

---

[**Try it live**](https://uihop.com/components/sortable-list) · [All components](../../README.md#components) · Group: Data display · Version 0.1.0 · [Source](.)
