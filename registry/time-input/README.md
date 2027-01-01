<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Time input

A typed time that reads 9, 930 and 9:30 pm, and shows what it understood.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/time-input-dark.webp">
  <img alt="Time input, a React component: A typed time that reads 9, 930 and 9:30 pm, and shows what it understood." src="../../.github/assets/components/time-input-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/time-input.json
```

Adds `components/uihop/time-input.tsx` to your app. Brings along [Input](../input). Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { Field } from "@/components/uihop/field"
import { TimeInput } from "@/components/uihop/time-input"

export function LiftTime() {
  return (
    <Field label="Lift starts at">
      <TimeInput name="lift" defaultValue="09:30" zone="In Bergen time" />
    </Field>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string \| null` |  | 24-hour time, such as "21:30", when you control it. null means empty, or not usable yet. |
| `defaultValue` | `string \| null` |  | The first time when you do not control it. |
| `onValueChange` | `(value: string \| null) => void` |  | Called with a 24-hour time, or null when the text is empty or not a time. |
| `hour12` | `boolean` | `false` | Shows 9:30 with an AM or PM key. Both styles can always be typed. |
| `zone` | `ReactNode` |  | Whose clock this is, such as "In Bergen time". It stands below the field. Only a label. |
| `name` | `string` |  | Sends the 24-hour time with a form, or an empty string. |
| `messages` | `Partial<Messages>` |  | Replaces any text, for example to translate it. |
| `...props` | `InputProps` |  | Every other prop of Input except type, start and end. className goes to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Leaves the field and writes the time out. With hour12, it reaches the AM or PM key first. |
| Enter or Space | On the AM or PM key, changes to the other half of the day. |

## When to use it

- A time that people know: a meeting, a delivery, an opening hour.

## When not to use it

- A choice between free times. Show the times as buttons.
- A length of time, such as 2 hours.

## Good to know

- Put it in a Field, or give it an aria-label.
- This component has no time zone logic. Convert on the server with the zone that you show.
- Without am or pm, a number is read as a 24-hour time: 9 is the morning. With hour12, the AM or PM key shows this and changes it.
- It explains text that is not a time by itself. Use the error of the Field for your own rules, such as opening hours.

## Check after installing

- Type 930, leave the field, and confirm that it shows 09:30.
- Type 25:00, leave the field, and confirm that the text stays with a message and the value is null.

---

[**Try it live**](https://uihop.com/components/time-input) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
