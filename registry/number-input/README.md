<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Number input

A quantity between two keys, with steps, limits and a unit. Typed numbers are never changed in silence.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/number-input-dark.webp">
  <img alt="Number input, a React component: A quantity between two keys, with steps, limits and a unit. Typed numbers are never changed in silence." src="../../.github/assets/components/number-input-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/number-input.json
```

Adds `components/uihop/number-input.tsx` to your app. Installs `@base-ui/react@1.10.0`, `lucide-react@1.96.0`.

## Example

```tsx
import { Field } from "@/components/uihop/field"
import { NumberInput } from "@/components/uihop/number-input"

export function CoatsField() {
  return (
    <Field label="Antifouling coats">
      <NumberInput name="coats" min={1} max={4} defaultValue={2} unit="coats" />
    </Field>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number \| null` |  | The number when you control it. null means empty, or not usable yet. |
| `defaultValue` | `number \| null` |  | The first number when you do not control it. |
| `onValueChange` | `(value: number \| null) => void` |  | Called with a number inside the limits, or null when it is empty, out of range, between steps or unreadable. |
| `min` | `number` |  | The lowest allowed number. The decrease button stops here. |
| `max` | `number` |  | The highest allowed number. The increase button stops here. |
| `step` | `number` | `1` | How much the keys change the number. A typed number between steps is explained, not accepted. |
| `unit` | `ReactNode` |  | Shown right after the number. |
| `locale` | `string` | `"en"` | How the number is written. |
| `className` | `string` |  | Goes to the outer element. |
| `messages` | `Partial<Messages>` |  | Replaces any text, for example to translate it. |
| `...props` | `ComponentProps<"input">` |  | Native input props except value, type, size, min, max and step. They go to the input. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Arrow up, Arrow down | Adds or subtracts one step. |
| Shift + arrow | Adds or subtracts ten steps. |

## When to use it

- A quantity with a known range: coats of paint, seats, length in metres.

## When not to use it

- An amount of money. Use MoneyInput.
- A number that is really a name, such as a berth or a phone. Use Input.
- An approximate value that does not need an exact number.

## Good to know

- Put it in a Field, or give it an aria-label.
- It explains its own limits. Do not repeat them in the hint or error of the Field.
- Use onValueChange, not onChange.
- null can mean empty or not usable yet. Do not save while it is null.
- Check the number on the server as well.
- Pass locale and messages together when you translate.

## Check after installing

- Hold the plus key until the maximum, and confirm that it stops and stays down.
- Type a number above the maximum, and confirm that it stays with a message and the value is null.
- Submit a form and confirm that the number is sent under its name.

---

[**Try it live**](https://uihop.com/components/number-input) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
