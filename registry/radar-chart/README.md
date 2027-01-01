<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Radar chart

A profile of three to eight qualities on one scale, alone or against another. A table below has every number.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/radar-chart-dark.webp">
  <img alt="Radar chart, a React component: A profile of three to eight qualities on one scale, alone or against another. A table below has every number." src="../../.github/assets/components/radar-chart-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/radar-chart.json
```

Adds `components/uihop/radar-chart.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { RadarChart } from "@/components/uihop/radar-chart"

export function Example() {
  return <RadarChart label="Hull survey" max={5} axes={["Hull", "Rigging", "Engine", "Sails"]} shapes={[{ name: "Now", values: [4, 3, 5, 2] }]} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What is judged. |
| `axes` | `string[]` |  | Three to eight qualities. Short names. |
| `max` | `number` |  | The end of the scale. It starts at zero. |
| `shapes` | `{ name: string; values: number[] }[]` |  | One or two. One value for each axis, from 0 to max. |
| `format` | `Intl.NumberFormatOptions` |  | How to write the numbers, such as { style: "currency", currency: "EUR" }. |
| `locale` | `string` | `"en"` | For numbers and dates. |
| `animate` | `boolean` | `false` | The shapes grow once from the centre. Off with reduced motion. |
| `className` | `string` |  | Added to the outer element. |

## When to use it

- Show a profile on one shared scale, such as a survey or a skill review.

## When not to use it

- Different units. Use a table.
- Exact comparison of values. Use column-chart.

## Good to know

- The order of the axes changes the shape. Keep related axes together and never change the order between two charts.
- Only the first two shapes are shown.

## Check after installing

- Confirm that the table shows the same numbers as the shape.
- Turn on reduced motion in the system. Everything is in place at once.

---

[**Try it live**](https://uihop.com/components/radar-chart) · [All components](../../README.md#components) · Group: Charts · Version 0.1.0 · [Source](.)
