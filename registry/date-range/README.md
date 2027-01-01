<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Date range

A start and an end joined by the number of days between them. Type both, press them in one calendar, or take a ready-made range.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/date-range-dark.webp">
  <img alt="Date range, a React component: A start and an end joined by the number of days between them. Type both, press them in one calendar, or take a ready-made range." src="../../.github/assets/components/date-range-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/date-range.json
```

Adds `components/uihop/date-range.tsx`, `components/uihop/range-rules.ts` to your app. Brings along [Button](../button), [Date picker](../date-picker). Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"

import { useState } from "react"
import { DateRange, type DateRangeValue } from "@/components/uihop/date-range"
import { addDays, addMonths, endOfMonth, startOfMonth } from "@/components/uihop/date-reading"

export function ReportDates({ today, onChange }: { today: string; onChange: (range: DateRangeValue) => void }) {
  const lastMonth = addMonths(today, -1)
  const [range, setRange] = useState<DateRangeValue | null>({ start: addDays(today, -6), end: today })
  return (
    <DateRange
      label="Report dates"
      locale="en-IE"
      today={today}
      max={today}
      maxDays={366}
      value={range}
      onValueChange={(next) => { setRange(next); if (next) onChange(next) }}
      presets={[
        { label: "Last 7 days", start: addDays(today, -6), end: today },
        { label: "Last month", start: startOfMonth(lastMonth), end: endOfMonth(lastMonth) },
      ]}
    />
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Required. Names both fields together. |
| `hint, error` | `ReactNode` |  | Help below the fields, or what to do next. |
| `value` | `{ start: string; end: string \| null } \| null` |  | The range when you control it. null means empty, or not usable yet. |
| `defaultValue` | `{ start, end } \| null` |  | The first range when you do not control it. |
| `onValueChange` | `(value, details: { empty: boolean }) => void` |  | Called with a range that follows every rule, or null. Not called while a range is half chosen in the calendar. details.empty is true when both fields are empty, so you can tell that from a date that is not finished. |
| `size` | `"default" \| "compact"` | `"default"` | compact is one 40px control that says the range in words, such as Last 7 days. Typing, presets and months are inside. onValueChange is then called only when it closes, with a complete range or null for any time. |
| `presets` | `{ label, start, end }[]` |  | Ranges to choose with one press. |
| `maxDays` | `number` |  | The longest range. Both ends count. |
| `openEnd` | `boolean` | `false` | Allows a range without an end. |
| `startName, endName` | `string` |  | Send the days as YYYY-MM-DD with a form. |
| `required, disabled, readOnly` | `boolean` |  | As for native fields. |
| `locale` | `string` | `"en"` | How dates are written, and the first day of the week. Pass the customer's locale. |
| `min, max` | `string` |  | The first and last day that can be chosen. They also help to settle unclear dates and missing years. |
| `unavailable` | `(day: string) => string \| false \| null \| undefined` |  | Why a day cannot be chosen, such as "Crane is booked". Return nothing for a free day. The reason is shown. |
| `today` | `string` |  | Today where it counts for you, such as currentDay("Europe/Dublin"). By default the day on this device. |
| `firstDay` | `number` |  | 0 is Sunday. By default the habit of the locale. |
| `order` | `"ask" \| "day-first" \| "month-first"` |  | What 03/04 means. By default it asks in English and in North America, and follows the locale elsewhere. |
| `words` | `Partial<DateWords>` |  | The words it understands: today, tomorrow, yesterday, this, next, last, in, ago, one, day, week, month, skip. Each is a list. Replace any of them. |
| `messages` | `Partial<Messages>` |  | Replaces any text, for example to translate it. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Arrow down in a field | Opens the calendar for that end. |
| Arrow keys, Home, End, Page Up, Page Down | Move in the calendar, as in DatePicker. |
| Enter, Space | Chooses the start, then the end. |
| Escape | Closes the calendar and keeps the last complete range. |

## When to use it

- The dates of a report or a log, a stay, a rental, a project with a start and an end.

## When not to use it

- One day. Use DatePicker.

## Good to know

- It has its own label. Do not put it in a Field.
- Both ends count, so 3 to 5 January is 3 days. If you sell nights, return count - 1 in messages.days.
- A range cannot go over an unavailable day.
- Calculate presets from the same today that you pass in.
- Check the order, the length and the taken days again on the server.
- The end day is included. A database query needs the time before the day after it.
- The two fields stand side by side from 37rem of their own width.

## Check after installing

- Press the end before the start in the calendar and confirm that they change places.
- Type an end before the start and confirm that a button offers to change them round.
- Choose more than maxDays by typing and confirm that it offers the longest allowed end.
- Open it on a phone and confirm that one month is shown.
- Close the calendar after choosing only a start and confirm that the earlier range is back.
- With size="compact", type half a date, click outside, and confirm that the earlier range is still there.

---

[**Try it live**](https://uihop.com/components/date-range) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
