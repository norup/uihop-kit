<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Month picker

Choose a month of a year, for a report, an invoice or a card. Months outside the limits cannot be chosen.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/month-picker-dark.webp">
  <img alt="Month picker, a React component: Choose a month of a year, for a report, an invoice or a card. Months outside the limits cannot be chosen." src="../../.github/assets/components/month-picker-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/month-picker.json
```

Adds `components/uihop/month-picker.tsx` to your app. Brings along [Button](../button). Installs `lucide-react@1.96.0`.

## Example

```tsx
import { MonthPicker } from "@/components/uihop/month-picker"

export function Example() {
  return <MonthPicker label="Report for" name="month" defaultYear={2027} max="2027-01" />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What the month is for. |
| `value` | `string \| null` |  | The chosen month, such as "2027-01". Use it with onValueChange. |
| `defaultValue` | `string \| null` | `null` | The month at the start, when the component keeps the value. |
| `onValueChange` | `(month: string) => void` |  | A month was chosen. |
| `defaultYear` | `number` |  | The year to open when no month is chosen. |
| `min, max` | `string` |  | The first and last month that can be chosen. |
| `name` | `string` |  | Sends the month with a form. |
| `locale` | `string` | `"en"` | For the names of the months. |
| `messages` | `Partial<{ previous, next }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Goes from the year buttons to the months. |
| Arrow keys | Choose the month before or after. |

## When to use it

- The day does not matter: reports, invoices, statements.

## When not to use it

- A single day. Use date-picker.
- A start and an end. Use date-range.

## Good to know

- Turning the year does not change the chosen month.
- Check the limits on the server too.
- defaultYear is required, because the server and the browser may be in different years.

## Check after installing

- Choose a month, turn the year and turn back. The month is still chosen.
- Confirm that a month after max cannot be chosen.
- Use only Tab and the arrow keys to choose a month.

---

[**Try it live**](https://uihop.com/components/month-picker) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
