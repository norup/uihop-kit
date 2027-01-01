<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Column chart

Compares up to three things in each group, side by side or stacked. Values below zero go down.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/column-chart-dark.webp">
  <img alt="Column chart, a React component: Compares up to three things in each group, side by side or stacked. Values below zero go down." src="../../.github/assets/components/column-chart-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/column-chart.json
```

Adds `components/uihop/column-chart.tsx` to your app. Brings along [Line chart](../line-chart). Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { ColumnChart } from "@/components/uihop/column-chart"

export function Example() {
  return <ColumnChart label="Lifts per quarter" groups={["Q1", "Q2", "Q3", "Q4"]} series={[{ name: "2026", values: [48, 131, 96, 72] }, { name: "2025", values: [41, 118, 102, 60] }]} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What is compared. It is the visible caption. |
| `groups` | `string[]` |  | Short names, in the order they are shown. |
| `series` | `{ name: string; values: (number \| null)[] }[]` |  | One to three. The first is the one that matters and is in colour. |
| `stacked` | `boolean` | `false` | Puts the series on top of each other. Only for parts of one total. |
| `format` | `Intl.NumberFormatOptions` |  | How to write the numbers, such as { style: "currency", currency: "EUR" }. |
| `locale` | `string` | `"en"` | For numbers and dates. |
| `animate` | `boolean` | `false` | The columns grow once from the zero line. Off with reduced motion. |
| `messages` | `Partial<{ missing, empty, group }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Arrow keys | Read the one before or after. |
| Home and End | Go to the first or the last one. |

## When to use it

- Compare the same few things across groups, such as this year and last year by quarter.

## When not to use it

- Long names or one series. Use bar-chart.
- Many dates. Use line-chart.

## Good to know

- Send null for an unknown value, never 0.
- More than about twelve groups do not fit on a phone.

## Check after installing

- Point at each group and confirm that the numbers above change.
- Send a negative value and confirm that its column goes down from the zero line.
- Turn on reduced motion in the system. Everything is in place at once.

---

[**Try it live**](https://uihop.com/components/column-chart) · [All components](../../README.md#components) · Group: Charts · Version 0.1.0 · [Source](.)
