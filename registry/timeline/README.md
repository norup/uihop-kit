<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Timeline

What happened, when and by whom, grouped by day. Quiet times show as a break in the line, and a mark shows where you stopped reading.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/timeline-dark.webp">
  <img alt="Timeline, a React component: What happened, when and by whom, grouped by day. Quiet times show as a break in the line, and a mark shows where you stopped reading." src="../../.github/assets/components/timeline-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/timeline.json
```

Adds `components/uihop/timeline.tsx` to your app. Brings along [Avatar group](../avatar-group). Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { Timeline } from "@/components/uihop/timeline"

export function History() {
  return (
    <Timeline
      timeZone="Europe/Oslo"
      events={[
        { id: "2", at: "2027-01-14T13:05:00Z", what: "Moved Kestrel to hall B", who: { name: "Tom Okafor" } },
        { id: "1", at: "2027-01-02T08:00:00Z", what: "Reminder sent" },
      ]}
    />
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `events` | `{ id, at, what, who?, detail? }[]` |  | Required, in any order. at is a Date or text with its offset. what starts with the verb. Leave out who when no person did it. |
| `timeZone` | `string` |  | Required. Decides where one day ends, such as "Europe/Oslo". |
| `now` | `string \| Date` |  | The current time, for Today and Yesterday. Without it, only dates are shown. |
| `seenAt` | `string \| Date` |  | The last visit of this person. A line separates what is new since then. |
| `locale` | `string` | `"en"` | For dates and times. |
| `messages` | `Partial<{ today, yesterday, gap, seen, empty }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## When to use it

- The history of one thing, such as a boat, an order or a customer.
- An activity feed: pass seenAt to show what is new.

## When not to use it

- Steps that are still to come. Use stepper.
- A log with filters and hundreds of rows. Use data-table.

## Good to know

- Take now on the server and pass it down. A time that is read while rendering in the browser can differ from the server.
- Never write text without an offset, such as "2027-01-14 14:05". Server and browser read it differently.
- For older events, put your own button under it and add to events. Days join by themselves.
- Do not leave out events without a word. The break in the line says how long nothing happened between two shown days.
- It works in server components.

## Check after installing

- Pass an event just before midnight in your time zone. It is under the right day.
- Pass seenAt between two events. The line is between them.

---

[**Try it live**](https://uihop.com/components/timeline) · [All components](../../README.md#components) · Group: Data display · Version 0.1.0 · [Source](.)
