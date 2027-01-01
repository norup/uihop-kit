<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Activity heatmap

Activity by day over weeks. Squares grow with the number, a day without data is not zero, and on a phone the weeks go down instead of off the screen.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/activity-heatmap-dark.webp">
  <img alt="Activity heatmap, a React component: Activity by day over weeks. Squares grow with the number, a day without data is not zero, and on a phone the weeks go down instead of off the screen." src="../../.github/assets/components/activity-heatmap-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/activity-heatmap.json
```

Adds `components/uihop/activity-heatmap.tsx`, `components/uihop/heatmap-days.ts` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { ActivityHeatmap } from "@/components/uihop/activity-heatmap"

export function Lifts() {
  return (
    <ActivityHeatmap
      label="Boats lifted per day"
      days={[
        { date: "2026-12-28", value: 11 },
        { date: "2026-12-29", value: null },
        { date: "2026-12-30", value: 0 },
        { date: "2026-12-31", value: 4 },
      ]}
    />
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What is counted. It is the visible caption. |
| `days` | `{ date: string; value: number \| null }[]` |  | Calendar days such as "2026-12-31", in any order. The range goes from the earliest to the latest, up to a year. |
| `firstDay` | `number` | `1` | First day of the week: 0 is Sunday, 1 is Monday. |
| `format` | `Intl.NumberFormatOptions` |  | How to write the numbers. |
| `locale` | `string` | `"en"` | For numbers and dates. |
| `messages` | `Partial<{ missing, empty, date }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Arrow keys | Move to the day or the week beside it, as seen on the screen. |
| Home and End | Go to the first or the last day. |

## When to use it

- People ask on which days something happens, and when it stopped.
- From about four weeks to a year of days.

## When not to use it

- Exact change over time. Use line-chart.
- A few days. Use bar-chart.
- Judging people by how often they are online.

## Good to know

- A day you leave out counts as no data. If nothing happened on a day, send 0.
- To fix the range, send its first and last day, with null if they are not known.
- Sizes compare with the busiest day in the range, so one very busy day makes the others small.
- Group by day in the time zone of the business on your server.
- Keep the days array outside the component or in useMemo when you have a year of days.
- Time runs from left to right in every language.

## Check after installing

- Press Tab until a day has a wide outline, then use the arrow keys at 1100px and at 375px. The outline moves the way the arrow points.
- Send 0 for one day and leave out another, and confirm that they look different.
- At 320px, confirm that the page does not scroll sideways.

---

[**Try it live**](https://uihop.com/components/activity-heatmap) · [All components](../../README.md#components) · Group: Charts · Version 0.1.0 · [Source](.)
