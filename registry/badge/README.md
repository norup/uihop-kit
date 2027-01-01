<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Badge

A short status in words. Each tone has its own shape as well as its colour.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/badge-dark.webp">
  <img alt="Badge, a React component: A short status in words. Each tone has its own shape as well as its colour." src="../../.github/assets/components/badge-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/badge.json
```

Adds `components/uihop/badge.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { Badge } from "@/components/uihop/badge"

export function InvoiceStatus({ paid }: { paid: boolean }) {
  return paid ? <Badge tone="positive">Paid</Badge> : <Badge tone="warning">Due tomorrow</Badge>
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `tone` | `"neutral" \| "positive" \| "warning" \| "negative"` | `"neutral"` | Ring, check, triangle or octagon. |
| `icon` | `ReactNode` |  | Replaces the shape. Pass null for none. Give your own icon aria-hidden. |

## When to use it

- The state of one thing in a list or a heading.

## When not to use it

- Something to press. Use a button.
- A sentence.

## Good to know

- The words carry the meaning. The shape is hidden from screen readers.
- There is no green on purpose: default shadcn themes have no success colour.
- Use negative only when something went wrong, so that red keeps its meaning.

## Check after installing

- Look at the page in greyscale and confirm that the four tones differ.

---

[**Try it live**](https://uihop.com/components/badge) · [All components](../../README.md#components) · Group: Data display · Version 0.1.0 · [Source](.)
