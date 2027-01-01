<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Donut chart

How a whole splits into parts. One part has the colour and the centre, small parts are grouped and can be opened, and a table has every number.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/donut-chart-dark.webp">
  <img alt="Donut chart, a React component: How a whole splits into parts. One part has the colour and the centre, small parts are grouped and can be opened, and a table has every number." src="../../.github/assets/components/donut-chart-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/donut-chart.json
```

Adds `components/uihop/donut-chart.tsx`, `components/uihop/donut-parts.ts` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { DonutChart } from "@/components/uihop/donut-chart"

export function Income() {
  return (
    <DonutChart
      label="Income by job"
      format={{ style: "currency", currency: "EUR" }}
      parts={[{ name: "Rigging", value: 8420 }, { name: "Hull paint", value: 3150 }, { name: "Storage", value: 2600 }]}
    />
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What the whole is. It is the visible caption. |
| `parts` | `{ name: string; value: number }[]` |  | In any order. The chart sorts them, and groups the small ones when there are more than five. |
| `main` | `string` | `the largest part` | The name of the part that matters. It gets the colour and the centre, and is never grouped. |
| `format` | `Intl.NumberFormatOptions` |  | How to write the numbers, such as { style: "currency", currency: "EUR" }. |
| `locale` | `string` | `"en"` | For numbers and dates. |
| `messages` | `Partial<{ other: (count: number) => string; total: string; empty: string }>` |  | Replaces any text, for example to translate it. |
| `animate` | `boolean` | `false` | The ring turns into place once. Off with reduced motion. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Go to the group of small parts, when there is one. |
| Enter or Space | Open or close it. |

## When to use it

- One question about one whole: how much of it is this part?
- The parts add up to everything.

## When not to use it

- Compare parts with each other, or see which of two close values is larger. Use bar-chart: people judge lengths better than angles.
- Values below zero, or parts that overlap, such as answers where people could choose several. Use bar-chart.
- Parts with an order of their own, such as age groups. Use bar-chart.
- Several wholes, or change over time. Use bar-chart or line-chart.
- Part of a limit, such as storage. Use meter.

## Good to know

- Set main when the page is about one part, such as "Overdue". Without it the largest part is in the centre.
- Send every part. Do not group or cut the list yourself: the chart names what is inside Other, and the total stays true.
- Names must be unique when you use main.
- Shares are rounded on their own, so they can add up to 99% or 101%.
- If a value is below zero, no ring is drawn. The table and the total remain.
- It works in a server component. A translated messages.other is a function, so then render it from a client component or define it in the same server file.

## Check after installing

- Pass eight parts, open Other with the keyboard, and confirm that its values add up.
- Pass one part and confirm that the ring is closed and says 100%.
- Look at it in grey and find each part with the small ring beside its name.

---

[**Try it live**](https://uihop.com/components/donut-chart) · [All components](../../README.md#components) · Group: Charts · Version 0.1.0 · [Source](.)
