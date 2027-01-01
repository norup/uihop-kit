<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Stat

One number, its change and what the change means in words. Two bars show then and now at their true size.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/stat-dark.webp">
  <img alt="Stat, a React component: One number, its change and what the change means in words. Two bars show then and now at their true size." src="../../.github/assets/components/stat-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/stat.json
```

Adds `components/uihop/stat.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { Stat } from "@/components/uihop/stat"

export function Unpaid() {
  return (
    <Stat
      label="Unpaid bills"
      value={4310}
      previous={3070}
      before="in November"
      goodWhen="down"
      format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
    >
      Two are more than 30 days late.
    </Stat>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | Required. What is counted, and for which time. |
| `value` | `number \| null` |  | Required. null when nobody knows. Zero is a number. |
| `previous` | `number \| null` |  | The same thing earlier. null when there was no earlier time. Leave it out to show no change. |
| `before` | `string` | `"before"` | When that was, so that it fits after "Up 6 from 32": "in November". |
| `goodWhen` | `"up" \| "down"` |  | Which direction is good news. Adds the word Better or Worse. Leave it out when neither is. |
| `format` | `Intl.NumberFormatOptions` |  | Currency, unit, percent or decimals. For percent, pass 0.43 for 43%. |
| `children` | `ReactNode` |  | Why it changed, or what to do about it. |
| `locale` | `string` | `"en"` | For numbers. |
| `messages` | `Partial<{ better, worse, up, down, same, points, first, unknown }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## When to use it

- A number that somebody acts on, at the top of a page or a report.

## When not to use it

- How much of a limit is used. Use usage-meter.
- A number that nobody would act on. Leave it out.

## Good to know

- Compare equal lengths of time. On 12 December, compare with 1 to 12 November and write before="by 12 November".
- Always set goodWhen for money, waiting time and errors. More is not always better.
- A change of a percentage is written in points, because from 40% to 43% is not 3%.
- Do not use notation: "compact". The change is calculated from rounded numbers.
- It works in server components.

## Check after installing

- Look at it in greyscale. You can still tell better from worse.
- Pass two numbers that round to the same text. It says Same, not Up 0.

---

[**Try it live**](https://uihop.com/components/stat) · [All components](../../README.md#components) · Group: Data display · Version 0.1.0 · [Source](.)
