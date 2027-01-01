<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Bar chart

Compares values with bars and numbers. Long names stay complete, values can go below zero, and it is a real table.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/bar-chart-dark.webp">
  <img alt="Bar chart, a React component: Compares values with bars and numbers. Long names stay complete, values can go below zero, and it is a real table." src="../../.github/assets/components/bar-chart-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/bar-chart.json
```

Adds `components/uihop/bar-chart.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { BarChart } from "@/components/uihop/bar-chart"

export function Hours() {
  return <BarChart label="Hours by job" rows={[{ name: "Rigging", value: 142 }, { name: "Hull paint", value: 118 }]} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What is compared. It is the visible caption. |
| `rows` | `{ name: string; value: number \| null }[]` |  | Shown in this order. null means not known. |
| `format` | `Intl.NumberFormatOptions` |  | How to write the numbers, such as { style: "currency", currency: "EUR" }. |
| `locale` | `string` | `"en"` | For numbers and dates. |
| `missing` | `string` | `"No data"` | In place of a value that is not known. |
| `empty` | `ReactNode` | `"No data yet"` | In place of the bars when there are no rows. |
| `animate` | `boolean` | `false` | The bars grow once from the zero line. Off with reduced motion. |
| `className` | `string` |  | Added to the outer element. |

## When to use it

- Compare up to about 20 named things.

## When not to use it

- Change over time. Use line-chart.
- One number. Show it as text.

## Good to know

- Sort the rows before you pass them, the largest first, unless they have an order of their own.
- Every value is printed, so there is no tooltip and nothing to focus.
- Send null for a value that is not known. 0 means zero.
- It works in a server component.

## Check after installing

- Pass a negative value and confirm that its bar goes the other way from the zero line.
- Pass a name of 60 letters at 320px and confirm that all of it can be read.
- Move through it with the table commands of a screen reader.

---

[**Try it live**](https://uihop.com/components/bar-chart) · [All components](../../README.md#components) · Group: Charts · Version 0.1.0 · [Source](.)
