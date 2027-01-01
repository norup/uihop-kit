<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Scatter chart

Two numbers for each thing. Shows if they go together and who stands apart. Every point can be read by name.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/scatter-chart-dark.webp">
  <img alt="Scatter chart, a React component: Two numbers for each thing. Shows if they go together and who stands apart. Every point can be read by name." src="../../.github/assets/components/scatter-chart-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/scatter-chart.json
```

Adds `components/uihop/scatter-chart.tsx` to your app. Brings along [Line chart](../line-chart). Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { ScatterChart } from "@/components/uihop/scatter-chart"

export function Example() {
  return <ScatterChart label="Do longer boats take longer?" x={{ label: "Length, metres" }} y={{ label: "Hours" }} points={[{ name: "Kestrel", x: 11.2, y: 38 }, { name: "Cora", x: 7.4, y: 12 }]} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | The question. It is the visible caption. |
| `points` | `{ name: string; x: number; y: number }[]` |  | One for each thing. |
| `x, y` | `{ label: string; format?: Intl.NumberFormatOptions; fromZero?: boolean }` |  | The two axes. |
| `main` | `string` |  | The name of the point to show first. Default: the highest. |
| `locale` | `string` | `"en"` | For numbers and dates. |
| `animate` | `boolean` | `false` | The points appear once. Off with reduced motion. |
| `messages` | `Partial<{ empty, name }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Arrow keys | Read the one before or after. |
| Home and End | Go to the first or the last one. |

## When to use it

- People ask if two numbers go together, or look for the unusual one.

## When not to use it

- Change over time. Use line-chart.
- More than a few hundred points. Group them first.

## Good to know

- Points that go together do not prove that one causes the other. Do not write that in the label.
- The axes do not start at zero unless you set fromZero.

## Check after installing

- Move the pointer and confirm that the nearest point is named.
- Use the arrow keys. They go through the points from left to right.
- Turn on reduced motion in the system. Everything is in place at once.

---

[**Try it live**](https://uihop.com/components/scatter-chart) · [All components](../../README.md#components) · Group: Charts · Version 0.1.0 · [Source](.)
