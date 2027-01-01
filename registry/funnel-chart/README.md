<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Funnel chart

Steps people go through and where they leave. The largest loss is said in words and is the only thing in colour.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/funnel-chart-dark.webp">
  <img alt="Funnel chart, a React component: Steps people go through and where they leave. The largest loss is said in words and is the only thing in colour." src="../../.github/assets/components/funnel-chart-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/funnel-chart.json
```

Adds `components/uihop/funnel-chart.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { FunnelChart } from "@/components/uihop/funnel-chart"

export function Bookings() {
  return (
    <FunnelChart
      label="Booking a berth, December"
      steps={[
        { name: "Opened the page", value: 1840 },
        { name: "Chose dates", value: 1210 },
        { name: "Paid", value: 402 },
      ]}
    />
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What people go through. It is the visible caption. |
| `steps` | `{ name: string; value: number }[]` |  | In the order people take them. value is how many reached the step. |
| `locale` | `string` | `"en"` | For numbers and dates. |
| `messages` | `Partial<{ loss: (lost: string, before: string, step: string) => string; noLoss, empty, step, count, change: string }>` |  | Replaces any text, for example to translate it or to count orders instead of people. |
| `className` | `string` |  | Added to the outer element. |

## When to use it

- People take the same steps in the same order, and you want to know where to look first.

## When not to use it

- Things that do not follow each other. Use bar-chart.
- How one number changes from week to week. Use line-chart.

## Good to know

- Count the same people in every step: those who started in the period and later reached it. Otherwise a step can be larger than the one before. The chart then shows a plus and does not hide it.
- The largest loss is the step that loses the most people, not the highest percentage. Change is compared with the step before.
- A step name completes the sentence "828 of 1,512 stop before …". Keep it short.
- Every number is printed, so there is no tooltip and nothing to focus.
- It works in a server component. A translated messages.loss is a function: a server component cannot pass it through a client component.

## Check after installing

- Pass a step larger than the one before and confirm that its change has a plus.
- Pass zero for the last step and confirm that it says −100%.
- Pass a name of 60 letters at 320px and confirm that all of it can be read.

---

[**Try it live**](https://uihop.com/components/funnel-chart) · [All components](../../README.md#components) · Group: Charts · Version 0.1.0 · [Source](.)
