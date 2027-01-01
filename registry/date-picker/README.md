<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Date picker

Type a date in your own way or pick it. A calendar page shows the day that was understood, and it asks when 03/04 is unclear.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/date-picker-dark.webp">
  <img alt="Date picker, a React component: Type a date in your own way or pick it. A calendar page shows the day that was understood, and it asks when 03/04 is unclear." src="../../.github/assets/components/date-picker-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/date-picker.json
```

Adds `components/uihop/date-picker.tsx`, `components/uihop/date-box.tsx`, `components/uihop/calendar-grid.tsx`, `components/uihop/date-reading.ts` to your app. Brings along [Button](../button), [Popover](../popover), [Drawer](../drawer). Installs `@base-ui/react@1.10.0`, `lucide-react@1.96.0`.

## Example

```tsx
"use client"

import { useState } from "react"
import { DatePicker } from "@/components/uihop/date-picker"
import { Field } from "@/components/uihop/field"

export function LiftField({ booked, today }: { booked: Record<string, string>; today: string }) {
  const [day, setDay] = useState<string | null>(null)
  return (
    <Field label="Lift out">
      <DatePicker name="lift" locale="en-IE" today={today} min={today} value={day} onValueChange={setDay} unavailable={(day) => booked[day]} />
    </Field>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string \| null` |  | A calendar day such as "2027-01-03". null means empty, or not usable yet. |
| `defaultValue` | `string \| null` |  | The first day when you do not control it. |
| `onValueChange` | `(day: string \| null, details: { empty: boolean }) => void` |  | Called with a day that can be used, or null while it is empty, unclear, unreadable, out of range or unavailable. It is also called while typing. details.empty is true when the field is empty, so you can tell that from a date that is not finished. |
| `size` | `"default" \| "compact"` | `"default"` | compact is 40px high like Input and Select, with the calendar button inside the box. For rows of filters. |
| `name` | `string` |  | Sends the day as YYYY-MM-DD with a form. |
| `locale` | `string` | `"en"` | How dates are written, and the first day of the week. Pass the customer's locale. |
| `min, max` | `string` |  | The first and last day that can be chosen. They also help to settle unclear dates and missing years. |
| `unavailable` | `(day: string) => string \| false \| null \| undefined` |  | Why a day cannot be chosen, such as "Crane is booked". Return nothing for a free day. The reason is shown. |
| `today` | `string` |  | Today where it counts for you, such as currentDay("Europe/Dublin"). By default the day on this device. |
| `firstDay` | `number` |  | 0 is Sunday. By default the habit of the locale. |
| `order` | `"ask" \| "day-first" \| "month-first"` |  | What 03/04 means. By default it asks in English and in North America, and follows the locale elsewhere. |
| `words` | `Partial<DateWords>` |  | The words it understands: today, tomorrow, yesterday, this, next, last, in, ago, one, day, week, month, skip. Each is a list. Replace any of them. |
| `messages` | `Partial<Messages>` |  | Replaces any text, for example to translate it. |
| `...props` | `ComponentProps<"input">` |  | Native input props except value, type, size, min and max. className goes to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Arrow down in the text | Opens the calendar. |
| Tab | Moves to the two answers when a date is unclear. |
| Arrow keys in the calendar | Moves by a day or a week. |
| Home, End | Moves to the start or end of the week. |
| Page Up, Page Down | Moves by a month. With Shift, by a year. |
| Enter, Space | Chooses the day. |
| Escape | Closes the calendar. |

## When to use it

- A deadline, a booking, a birthday: any one day.

## When not to use it

- Two days that belong together. Use DateRange.
- A moment with a time. This has no time of day.

## Good to know

- Values are strings such as 2027-01-03, never Date objects. new Date(value).getDate() can give the day before in some time zones. Use writeDay to show a day and addDays to calculate.
- Put it in a Field, or give it an aria-label.
- date-reading.ts has no React. Import from it on the server: readDate, currentDay, writeDay, addDays, addMonths, daysBetween.
- Pass today when your business has its own time zone. The device of the visitor can be a day away.
- Always check the day again on the server, also the unavailable days.
- It explains its own limits. Do not repeat them in the Field.
- The Gregorian calendar is always used, also in Thai, Persian and Arabic.
- today, tomorrow and yesterday already work in the language of locale. Pass words for the rest.

## Check after installing

- Type 3 jan, 03.01.27 and tomorrow. Confirm that the calendar page and the grey date show how each was read.
- Type 03/04 with locale en-IE and press Tab. Confirm that it asks, and that the focus is on the first answer.
- Submit a form and confirm that the value under its name is YYYY-MM-DD.
- Open the calendar and use the arrow keys, Page Down and Enter.
- Set the computer to another time zone and confirm that the value stays the same day.

---

[**Try it live**](https://uihop.com/components/date-picker) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
