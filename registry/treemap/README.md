<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Treemap

Many parts of a whole, by area. Press any box to read its name, value and share.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/treemap-dark.webp">
  <img alt="Treemap, a React component: Many parts of a whole, by area. Press any box to read its name, value and share." src="../../.github/assets/components/treemap-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/treemap.json
```

Adds `components/uihop/treemap.tsx`, `components/uihop/treemap-layout.ts` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { Treemap } from "@/components/uihop/treemap"

export function Example() {
  return <Treemap label="Storage by folder" parts={[{ name: "Photos", value: 28 }, { name: "Surveys", value: 9 }, { name: "Invoices", value: 2 }]} format={{ style: "unit", unit: "gigabyte" }} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What the whole is. |
| `parts` | `{ name: string; value: number }[]` |  | In any order, with different names, up to about fifteen. Zero and less are left out. |
| `format` | `Intl.NumberFormatOptions` |  | How to write the numbers, such as { style: "currency", currency: "EUR" }. |
| `locale` | `string` | `"en"` | For numbers and dates. |
| `animate` | `boolean` | `false` | The boxes appear once. Off with reduced motion. |
| `empty` | `string` | `"No data yet"` | In place of the chart when there is nothing to show. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Goes to the next one. |
| Enter or Space | Chooses it. |

## When to use it

- Find what takes the most room among many parts.

## When not to use it

- Five parts or fewer. Use donut-chart.
- Exact comparison. Use bar-chart.

## Good to know

- Names must be different, because the chosen part is found by its name.
- Small boxes have no visible name until they are pressed. Group very small parts yourself.

## Check after installing

- Press the smallest box and confirm that its name and share appear above.
- Go through the boxes with Tab. The focus is always visible.
- Turn on reduced motion in the system. Everything is in place at once.

---

[**Try it live**](https://uihop.com/components/treemap) · [All components](../../README.md#components) · Group: Charts · Version 0.1.0 · [Source](.)
