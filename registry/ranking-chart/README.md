<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Ranking chart

Who is ahead. Rows move to their new place when the numbers change, so people see who passed whom.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/ranking-chart-dark.webp">
  <img alt="Ranking chart, a React component: Who is ahead. Rows move to their new place when the numbers change, so people see who passed whom." src="../../.github/assets/components/ranking-chart-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/ranking-chart.json
```

Adds `components/uihop/ranking-chart.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { RankingChart } from "@/components/uihop/ranking-chart"

export function Example() {
  return <RankingChart label="Hours this month" rows={[{ name: "Aya", value: 42 }, { name: "Tomas", value: 38 }, { name: "Ines", value: 51 }]} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What decides the place. |
| `rows` | `{ name: string; value: number }[]` |  | In any order, with different names. Zero or more. |
| `format` | `Intl.NumberFormatOptions` |  | How to write the numbers, such as { style: "currency", currency: "EUR" }. |
| `locale` | `string` | `"en"` | For numbers. |
| `empty` | `string` | `"No data yet"` | In place of the rows when there are none. |
| `className` | `string` |  | Added to the outer element. |

## When to use it

- The order matters, and it changes while people look or when they choose another period.

## When not to use it

- The order is fixed or values are below zero. Use bar-chart.
- Ranking people by output can do harm. Ask the owner first.

## Good to know

- Keep the same component mounted and change rows. A new key starts again without motion.
- Names are the identity of a row and must be different. A long name is cut, so keep names short.

## Check after installing

- Change a value so that two rows swap, and confirm that both move.
- With a screen reader, confirm that the list is in the new order.
- Turn on reduced motion in the system. Everything is in place at once.

---

[**Try it live**](https://uihop.com/components/ranking-chart) · [All components](../../README.md#components) · Group: Motion · Version 0.1.0 · [Source](.)
