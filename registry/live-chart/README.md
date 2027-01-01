<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Live chart

Values as they arrive. The line glides to the left, and a button stops it for reading.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/live-chart-dark.webp">
  <img alt="Live chart, a React component: Values as they arrive. The line glides to the left, and a button stops it for reading." src="../../.github/assets/components/live-chart-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/live-chart.json
```

Adds `components/uihop/live-chart.tsx` to your app. Brings along [Button](../button), [Line chart](../line-chart). Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { LiveChart } from "@/components/uihop/live-chart"

export function Wind({ points }: { points: { at: number; value: number | null }[] }) {
  return <LiveChart label="Wind at the pier" points={points} every={1000} range={[0, 20]} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What is measured. |
| `points` | `{ at: string \| number; value: number \| null }[]` |  | Oldest first, at equal steps. at must be different for each, such as a time. |
| `every` | `number` |  | Milliseconds between two values. The line glides for this long. |
| `size` | `number` | `30` | How many values are visible. |
| `range` | `[number, number]` |  | The ends of the scale. Without them it follows the visible values, and can jump. |
| `format` | `Intl.NumberFormatOptions` |  | How to write the numbers, such as { style: "currency", currency: "EUR" }. |
| `locale` | `string` | `"en"` | For numbers. |
| `messages` | `Partial<{ pause, play, empty, lowest, highest, missing }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Enter or Space | On the button: stops or goes on. |

## When to use it

- A value changes every second or so, and people watch it.

## When not to use it

- Values that change once an hour. Use line-chart.

## Good to know

- Keep at least size + 1 points, and remove older ones, or the list grows without end.
- Add a null point when a value did not arrive. Do not repeat the last one.
- Do not remove the stop button. People must be able to stop moving content.
- Values are not announced while they arrive. Announce only a limit that was passed.

## Check after installing

- Press the stop button and confirm that the line and the number stand still.
- Press it again. The newest value is back.
- Turn on reduced motion in the system. The line jumps to each new value and does not glide.

---

[**Try it live**](https://uihop.com/components/live-chart) · [All components](../../README.md#components) · Group: Motion · Version 0.1.0 · [Source](.)
