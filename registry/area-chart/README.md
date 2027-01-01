<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Area chart

How a total is made up over time. Read the total and each part for any date, by pointer, touch or keyboard.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/area-chart-dark.webp">
  <img alt="Area chart, a React component: How a total is made up over time. Read the total and each part for any date, by pointer, touch or keyboard." src="../../.github/assets/components/area-chart-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/area-chart.json
```

Adds `components/uihop/area-chart.tsx` to your app. Brings along [Line chart](../line-chart). Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { AreaChart } from "@/components/uihop/area-chart"

export function Example() {
  return <AreaChart label="Hours by job" dates={["2026-10", "2026-11", "2026-12"]} dateFormat={{ month: "short" }} parts={[{ name: "Rigging", values: [90, 110, 142] }, { name: "Paint", values: [60, 84, 118] }]} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What is added up. It is the visible caption. |
| `dates` | `string[]` |  | Oldest first: "2026-12-31", or "2026-12" for months. |
| `parts` | `{ name: string; values: (number \| null)[] }[]` |  | Two to four parts of one total, zero or more. The first is at the bottom and in colour. |
| `format` | `Intl.NumberFormatOptions` |  | How to write the numbers, such as { style: "currency", currency: "EUR" }. |
| `dateFormat` | `Intl.DateTimeFormatOptions` | `{ day: "numeric", month: "short" }` | How to write a date. |
| `locale` | `string` | `"en"` | For numbers and dates. |
| `animate` | `boolean` | `false` | Uncovers the chart once, from left to right. Off with reduced motion. |
| `messages` | `Partial<{ total, missing, empty, date }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Arrow keys | Read the one before or after. |
| Home and End | Go to the first or the last one. |

## When to use it

- People ask how a total changed, and which part changed it.

## When not to use it

- Lines that do not add up to one total. Use line-chart.
- Values below zero.
- One moment only. Use donut-chart.

## Good to know

- Put the part that matters first. Only the lowest part lies on a flat line, so only its shape is easy to read.
- Send null for a missing value, never 0. If one part is missing, the whole date becomes a gap, because its total is not known.

## Check after installing

- Send null in one part and confirm that the date is a gap and the total says No data.
- Press Tab until the chart has a focus ring, then the left arrow, and confirm that the numbers change.
- Turn on reduced motion in the system. Everything is in place at once.

---

[**Try it live**](https://uihop.com/components/area-chart) · [All components](../../README.md#components) · Group: Charts · Version 0.1.0 · [Source](.)
