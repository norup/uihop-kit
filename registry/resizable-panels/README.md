<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Resizable panels

Two panels with a handle between them. Remembers the size, works with the keyboard, and stacks where space is narrow.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/resizable-panels-dark.webp">
  <img alt="Resizable panels, a React component: Two panels with a handle between them. Remembers the size, works with the keyboard, and stacks where space is narrow." src="../../.github/assets/components/resizable-panels-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/resizable-panels.json
```

Adds `components/uihop/resizable-panels.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
"use client"
import { ResizablePanels } from "@/components/uihop/resizable-panels"

export function Yard() {
  return <ResizablePanels className="h-96" label="Width of the boat list" saveAs="boats" defaultSize={35} first={<p>Boats</p>} second={<p>Kestrel</p>} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `first` | `ReactNode` |  | The panel whose size is set, usually a list. |
| `second` | `ReactNode` |  | The panel that takes the rest. |
| `label` | `string` |  | Names the handle for screen readers. |
| `saveAs` | `string` |  | Remembers the size in this browser under this name. Use a different one for each place. |
| `defaultSize` | `number` |  | Size of the first panel in percent. The default is 40. |
| `min, max` | `number` |  | Limits in percent. The defaults are 20 and 80. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Arrow left and right | Move the handle. |
| Home and End | Go to the smallest and the largest size. |
| Enter | Goes back to the default size. A double click does the same. |

## When to use it

- A list next to its details, or a text next to its preview, where people need different widths.

## When not to use it

- Panels with a fixed good width. Use a grid.

## Good to know

- Give it a height with className, and each panel scrolls on its own.
- Below 32rem of its own width the panels stand under each other and the handle is gone.
- The size is read in the browser, so a saved size appears right after the first paint.

## Check after installing

- Move the handle, reload and confirm that the size is the same.
- Move it with the arrow keys only.
- Open it at 375 pixels. Both panels are readable and there is no handle.

---

[**Try it live**](https://uihop.com/components/resizable-panels) · [All components](../../README.md#components) · Group: Data display · Version 0.1.0 · [Source](.)
