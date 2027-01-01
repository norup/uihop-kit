<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Sparkline

The shape of a trend in one table cell. A missing value leaves a gap, and screen readers get a sentence.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/sparkline-dark.webp">
  <img alt="Sparkline, a React component: The shape of a trend in one table cell. A missing value leaves a gap, and screen readers get a sentence." src="../../.github/assets/components/sparkline-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/sparkline.json
```

Adds `components/uihop/sparkline.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { Sparkline } from "@/components/uihop/sparkline"

export function Trend({ hours }: { hours: (number | null)[] }) {
  return <Sparkline label="Hours per week" values={hours} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What is counted. Only screen readers get it. |
| `values` | `(number \| null)[]` |  | Oldest first, at equal steps. null leaves a gap. |
| `format` | `Intl.NumberFormatOptions` |  | How to write the numbers, such as { style: "currency", currency: "EUR" }. |
| `locale` | `string` | `"en"` | For numbers and dates. |
| `text` | `string` |  | Replaces the whole sentence for screen readers, for example to translate it. |
| `className` | `string` |  | Changes the size, such as "w-32". |

## When to use it

- A row already shows a number, and people ask if it goes up or down.

## When not to use it

- People need the values. Use line-chart.
- People compare the height of two rows. Every line has its own scale.

## Good to know

- Put the newest number next to it as text.
- Send null for a missing value, never 0.
- It works in a server component.

## Check after installing

- Pass null in the middle and confirm that the line has a gap.
- Pass equal values and confirm that the line is flat in the middle.

---

[**Try it live**](https://uihop.com/components/sparkline) · [All components](../../README.md#components) · Group: Charts · Version 0.1.0 · [Source](.)
