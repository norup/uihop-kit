<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Calendar

Events by month or week, and a list of days on phones. Events can last for days, overlap or end after midnight.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/calendar-dark.webp">
  <img alt="Calendar, a React component: Events by month or week, and a list of days on phones. Events can last for days, overlap or end after midnight." src="../../.github/assets/components/calendar-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/calendar.json
```

Adds `components/uihop/calendar.tsx`, `components/uihop/calendar-views.tsx`, `components/uihop/calendar-rules.ts` to your app. Brings along [Button](../button), [Date picker](../date-picker). Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"

import { Calendar, type CalendarEvent } from "@/components/uihop/calendar"

const events: CalendarEvent[] = [
  { id: "1", title: "Crane on hire", start: "2027-01-12", end: "2027-01-15" },
  { id: "2", title: "Lift out Kestrel", start: "2027-01-12T09:00", end: "2027-01-12T10:30" },
]

export function Plan({ open }: { open: (id: string) => void }) {
  return <Calendar events={events} defaultDay="2027-01-12" onChoose={(event) => open(event.id)} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `events` | `{ id, title, start, end? }[]` |  | start and end are "2027-01-12T09:00", or "2027-01-12" for whole days. The end of whole days is the last day. |
| `onChoose` | `(event: CalendarEvent) => void` |  | An event was chosen. Without it, events are plain text. |
| `onRangeChange` | `(first: string, last: string) => void` |  | The visible days, at the start and after each turn. Load these events. |
| `loading` | `boolean` | `false` | While the visible days load. |
| `defaultView` | `"month" \| "week"` | `"month"` | The view at the start. |
| `defaultDay` | `string` |  | The day to open at. By default today. |
| `today` | `string` |  | Today where the events happen. By default the day on this device. |
| `locale` | `string` | `"en"` | Names, times and the first day of the week. |
| `messages` | `Partial<CalendarMessages>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Moves through the controls and the events, in the order of time. |
| Enter or Space | Opens the event, or the week of a day with more events than fit. |

## When to use it

- People look at what is planned, and when it is free.

## When not to use it

- Choose a date. Use date-picker or date-range.

## Good to know

- Times have no time zone. Change them to the clock of the place on your server, and do not send Z or an offset.
- Events do not repeat by themselves. Send each one.
- Set loading while events load, because an empty calendar looks like free time.
- Ignore an answer for days that are no longer visible.
- Below 672px of its own width it becomes a list.

## Check after installing

- Add five events on one day and confirm that the month says how many are hidden.
- Add an event from 22:00 to 02:00 and confirm that the week shows one bar over both days, above the hours.
- Make the container 375px wide and confirm that you get a list with complete names.

---

[**Try it live**](https://uihop.com/components/calendar) · [All components](../../README.md#components) · Group: Data display · Version 0.1.0 · [Source](.)
