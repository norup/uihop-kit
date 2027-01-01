<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Input

A text input with room for an icon, a currency or a unit.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/input-dark.webp">
  <img alt="Input, a React component: A text input with room for an icon, a currency or a unit." src="../../.github/assets/components/input-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/input.json
```

Adds `components/uihop/input.tsx` to your app. Installs `@base-ui/react@1.10.0`.

## Example

```tsx
import { Field } from "@/components/uihop/field"
import { Input } from "@/components/uihop/input"

export function RateField() {
  return (
    <Field label="Hourly rate in euros">
      <Input name="rate" inputMode="decimal" defaultValue="68" start="€" end="per hour" />
    </Field>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `start` | `ReactNode` |  | Shown inside the box before the text. |
| `end` | `ReactNode` |  | Shown inside the box after the text. Can be a small button. |
| `className` | `string` |  | Goes to the box around the input. |
| `...props` | `ComponentProps<"input">` |  | Every native input prop, including ref. They go to the input. |

## When to use it

- Short text: a name, an email, an amount, a search.

## When not to use it

- Text longer than one line. Use Textarea.
- A choice from a known list. Use Select, RadioGroup or RadioCards.
- A quantity with steps and limits. Use NumberInput.
- An amount of money. Use MoneyInput.

## Good to know

- Put it in a Field, or give it an aria-label.
- Text in start and end is not part of the accessible name. Put the unit in the label too.
- For money use MoneyInput. For a quantity with steps use NumberInput. Do not use type="number".
- Set autoComplete for personal details.

## Check after installing

- Click the start or end text and confirm that the input gets the focus.
- Submit a form and confirm that the value is sent under its name.

---

[**Try it live**](https://uihop.com/components/input) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
