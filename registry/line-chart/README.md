<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Line chart

Change over time for one to three lines. Missing days are gaps, an unfinished day looks unfinished, and a key on the time axis reads any day by touch or keyboard.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/line-chart-dark.webp">
  <img alt="Line chart, a React component: Change over time for one to three lines. Missing days are gaps, an unfinished day looks unfinished, and a key on the time axis reads any day by touch or keyboard." src="../../.github/assets/components/line-chart-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/line-chart.json
```

Adds `components/uihop/line-chart.tsx`, `components/uihop/chart-scale.ts` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { LineChart } from "@/components/uihop/line-chart"

export function Lifts() {
  return (
    <LineChart
      label="Boats lifted per day"
      dates={["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31"]}
      lines={[{ name: "Boats", values: [11, null, 15, 4], unfinished: true }]}
    />
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What is counted. It is the visible caption. |
| `dates` | `string[]` |  | Oldest first: "2026-12-31", or "2026-12" for months. |
| `lines` | `{ name: string; values: (number \| null)[]; unfinished?: boolean }[]` |  | One to three. The first is the one that matters. unfinished marks its last value as not final. |
| `format` | `Intl.NumberFormatOptions` |  | How to write the numbers, such as { style: "currency", currency: "EUR" }. |
| `dateFormat` | `Intl.DateTimeFormatOptions` | `{ day: "numeric", month: "short" }` | How to write a date. |
| `locale` | `string` | `"en"` | For numbers and dates. |
| `fromZero` | `boolean` | `true` | Turn it off where zero means nothing special, such as a temperature. |
| `messages` | `Partial<{ missing, unfinished, empty, date }>` |  | Replaces any text, for example to translate it. |
| `animate` | `boolean` | `false` | Uncovers the lines once, from left to right. Off with reduced motion. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Arrow keys | Read the day before or after. |
| Home and End | Go to the first or the last day. |

## When to use it

- People ask how something changed, and when.

## When not to use it

- Compare named things. Use bar-chart.
- Two units, such as euros and hours. Use two charts.
- More than three lines. Show the important one and a table.

## Good to know

- Send null for a missing value, never 0. A date that is left out of regular data also becomes a gap, so for a place closed at weekends decide if you send 0 or weekly totals.
- Set unfinished when the last period still runs. At rest the chart then shows the newest finished one.
- Dates are calendar days. Group by day in the time zone of the business on your server.
- Time runs from left to right in every language.

## Check after installing

- Send null for two days and confirm that the line stops and starts again.
- Press Tab until the date has a focus ring, then the left arrow, and confirm that the number changes.
- On a phone, slide a finger over the chart. The page still scrolls up and down.

---

[**Try it live**](https://uihop.com/components/line-chart) · [All components](../../README.md#components) · Group: Charts · Version 0.1.0 · [Source](.)
