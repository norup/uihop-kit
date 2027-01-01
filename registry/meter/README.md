<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Meter

How much of a limit is used. It says what happens at the end before the end is reached.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/meter-dark.webp">
  <img alt="Meter, a React component: How much of a limit is used. It says what happens at the end before the end is reached." src="../../.github/assets/components/meter-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/meter.json
```

Adds `components/uihop/meter.tsx` to your app. Installs `@base-ui/react@1.10.0`.

## Example

```tsx
import { Meter } from "@/components/uihop/meter"

export function Storage({ used }: { used: number }) {
  return (
    <Meter
      label="Storage"
      used={used}
      limit={50}
      format={{ style: "unit", unit: "gigabyte" }}
      near="At 50 GB, new photos are not saved."
      full="New photos are not saved. Delete some to make room."
    />
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What is limited, such as "Storage". |
| `used` | `number` |  | The used amount. It may be more than the limit. |
| `limit` | `number` |  | The end of the bar. |
| `near` | `ReactNode` |  | What will happen at the end. Shown when a fifth or less is left. |
| `full` | `ReactNode` |  | What happens now, and the way out. Shown when nothing is left. |
| `format` | `Intl.NumberFormatOptions` |  | How to write the numbers, such as { style: "currency", currency: "EUR" }. |
| `locale` | `string` | `"en"` | For numbers and dates. |
| `text` | `string` |  | Replaces "38 of 50", for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## When to use it

- Fixed limits, such as storage or seats, also several below each other.

## When not to use it

- A budget in which the next step has a cost. Use usage-meter.
- Progress of a task. Use progress.
- There is no limit, or the used amount is not known. Show text.

## Good to know

- The meter only shows. Check the limit on your server.
- Write near and full as facts: what stops, and what stays safe. Both can hold a link.

## Check after installing

- Pass 40 of 50 and confirm that the near text is shown.
- Pass 54 of 50 and confirm that the bar stays inside its track and the text says 54 of 50.

---

[**Try it live**](https://uihop.com/components/meter) · [All components](../../README.md#components) · Group: Data display · Version 0.1.0 · [Source](.)
