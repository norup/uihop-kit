<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Gauge chart

One value on a dial. The needle turns to each new value, and words say if it is as it should be.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/gauge-chart-dark.webp">
  <img alt="Gauge chart, a React component: One value on a dial. The needle turns to each new value, and words say if it is as it should be." src="../../.github/assets/components/gauge-chart-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/gauge-chart.json
```

Adds `components/uihop/gauge-chart.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { GaugeChart } from "@/components/uihop/gauge-chart"

export function Example() {
  return <GaugeChart label="North hall" value={6.5} min={-10} max={20} good={[4, 12]} format={{ style: "unit", unit: "celsius" }} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What is measured. |
| `value` | `number \| null` |  | null when nobody knows. Zero is a number. |
| `min, max` | `number` |  | The ends of the dial. A value outside stops at the end, and the text shows the real number. |
| `good` | `[number, number]` |  | From where to where it is as it should be. Without it there is no judgement. |
| `format` | `Intl.NumberFormatOptions` |  | How to write the numbers, such as { style: "currency", currency: "EUR" }. |
| `locale` | `string` | `"en"` | For the numbers. |
| `messages` | `Partial<{ low, good, high, missing }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## When to use it

- One value has a range in which it is good, such as a temperature or a pressure.

## When not to use it

- A limit that fills up. Use meter.
- Change over time. Use line-chart or live-chart.

## Good to know

- Send null when the sensor does not answer. Never repeat the last value as if it were new.
- It does not announce changes. Announce it yourself when the value leaves the good range.

## Check after installing

- Send a value above max. The needle stops at the end and the text shows the real number.
- Send null. There is no needle and it says No data.
- Turn on reduced motion in the system. Everything is in place at once.

---

[**Try it live**](https://uihop.com/components/gauge-chart) · [All components](../../README.md#components) · Group: Motion · Version 0.1.0 · [Source](.)
