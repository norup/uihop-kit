<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Ranking player

A ranking over time. Play it to watch who passes whom, or slide to one period.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/ranking-player-dark.webp">
  <img alt="Ranking player, a React component: A ranking over time. Play it to watch who passes whom, or slide to one period." src="../../.github/assets/components/ranking-player-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/ranking-player.json
```

Adds `components/uihop/ranking-player.tsx` to your app. Brings along [Button](../button), [Ranking chart](../ranking-chart). Installs `lucide-react@1.96.0`.

## Example

```tsx
import { RankingPlayer } from "@/components/uihop/ranking-player"

export function Example() {
  return <RankingPlayer label="Lifts per yard" periods={[{ name: "2025", rows: [{ name: "North", value: 40 }, { name: "South", value: 52 }] }, { name: "2026", rows: [{ name: "North", value: 61 }, { name: "South", value: 55 }] }]} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What decides the place. |
| `periods` | `{ name: string; rows: { name: string; value: number }[] }[]` |  | Oldest first, with the same names in every period. It opens at the newest. |
| `every` | `number` | `1200` | Milliseconds for each period. |
| `format` | `Intl.NumberFormatOptions` |  | How to write the numbers, such as { style: "currency", currency: "EUR" }. |
| `locale` | `string` | `"en"` | For numbers. |
| `messages` | `Partial<{ play, pause, again, period }>` |  | Replaces any text, for example to translate it. |
| `empty` | `string` |  | In place of the rows when there are none. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Enter or Space | On the button: plays or stops. |
| Arrow keys | On the slider: one period back or forward. |

## When to use it

- Tell the story of how an order came to be, in a report or a presentation.

## When not to use it

- People need the exact values of all periods. Use a table.
- Two periods. Use column-chart.

## Good to know

- It never starts by itself. Do not add that: moving content needs a person who asked for it.
- Keep it under about ten rows, so that all of them are visible while it plays.

## Check after installing

- Press play and then the slider. It stops and stays at the chosen period.
- Use only the keyboard to play, stop and choose a period.
- Turn on reduced motion in the system. Rows change places without gliding.

---

[**Try it live**](https://uihop.com/components/ranking-player) · [All components](../../README.md#components) · Group: Motion · Version 0.1.0 · [Source](.)
