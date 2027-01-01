<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Motion list

A list that shows what happened to it. New items appear, removed ones fade, and the others move to their new place.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/motion-list-dark.webp">
  <img alt="Motion list, a React component: A list that shows what happened to it. New items appear, removed ones fade, and the others move to their new place." src="../../.github/assets/components/motion-list-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/motion-list.json
```

Adds `components/uihop/motion-list.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
"use client"
import { MotionList } from "@/components/uihop/motion-list"

export function Jobs({ jobs }: { jobs: { id: string; title: string }[] }) {
  return <MotionList items={jobs} getKey={(job) => job.id} className="grid gap-2">{(job) => job.title}</MotionList>
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `Item[]` |  | In the order they are shown. |
| `getKey` | `(item: Item) => string` |  | The identity of an item. It must stay the same when the item moves. |
| `children` | `(item: Item, index: number) => ReactNode` |  | What is inside the li. |
| `itemClassName` | `string` |  | Classes for each li. |
| `...props` | `ComponentProps<"ul">` |  | Go to the ul, such as className and aria-label. |

## When to use it

- Items are added, removed or sorted while people look, and they must not lose their place.

## When not to use it

- Drag to sort. Use sortable-list.
- Hundreds of visible rows, or filtering with every key. Use a plain list.

## Good to know

- Never use the index as the key.
- If the removed item had the focus, move the focus yourself, for example to the heading of the list.
- Changes of text or height inside an item do not animate the others. Only changes of the items do.

## Check after installing

- Sort twice quickly. No item jumps.
- Remove an item and use Tab at once. The focus never goes into the item that fades.
- Turn on reduced motion in the system. Everything is in place at once.

---

[**Try it live**](https://uihop.com/components/motion-list) · [All components](../../README.md#components) · Group: Motion · Version 0.1.0 · [Source](.)
