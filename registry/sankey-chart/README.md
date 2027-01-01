<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Sankey chart

Where something comes from and where it goes. Press a name on either side to follow it.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/sankey-chart-dark.webp">
  <img alt="Sankey chart, a React component: Where something comes from and where it goes. Press a name on either side to follow it." src="../../.github/assets/components/sankey-chart-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/sankey-chart.json
```

Adds `components/uihop/sankey-chart.tsx`, `components/uihop/sankey-layout.ts` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { SankeyChart } from "@/components/uihop/sankey-chart"

export function Example() {
  return <SankeyChart label="Where the income goes" links={[{ from: "Storage", to: "Wages", value: 5200 }, { from: "Storage", to: "Rent", value: 2100 }, { from: "Rigging", to: "Wages", value: 3900 }]} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What moves. |
| `links` | `{ from: string; to: string; value: number }[]` |  | How much goes from one name to another. Zero and less are left out. |
| `format` | `Intl.NumberFormatOptions` |  | How to write the numbers, such as { style: "currency", currency: "EUR" }. |
| `locale` | `string` | `"en"` | For numbers and dates. |
| `animate` | `boolean` | `false` | Uncovers the ribbons once, from start to end. Off with reduced motion. |
| `messages` | `Partial<{ from, to, amount, empty }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Goes to the next one. |
| Enter or Space | Chooses it. |

## When to use it

- Show how amounts split and join between two sides, such as income and costs.

## When not to use it

- Steps that people leave. Use funnel-chart.
- More than two stages. This chart has two sides only.

## Good to know

- Keep each side to about six names. Group the rest.
- The same name on both sides counts as two different things.

## Check after installing

- Press a name on the right and confirm that only its ribbons are in colour.
- Confirm that the amounts on both sides have the same sum.
- Turn on reduced motion in the system. Everything is in place at once.

---

[**Try it live**](https://uihop.com/components/sankey-chart) · [All components](../../README.md#components) · Group: Charts · Version 0.1.0 · [Source](.)
