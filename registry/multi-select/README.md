<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Multi-select

Choose several from a list. Every choice stays in view and can be removed on its own.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/multi-select-dark.webp">
  <img alt="Multi-select, a React component: Choose several from a list. Every choice stays in view and can be removed on its own." src="../../.github/assets/components/multi-select-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/multi-select.json
```

Adds `components/uihop/multi-select.tsx` to your app. Installs `@base-ui/react@1.10.0`, `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { useState } from "react"
import { MultiSelect, type Choice } from "@/components/uihop/multi-select"

const crew: Choice[] = [{ value: "ines", label: "Ines Dahl" }, { value: "tomas", label: "Tomas Vik" }]

export function Crew() {
  const [people, setPeople] = useState<Choice[]>([])
  return <MultiSelect label="Crew" name="crew" options={crew} value={people} onValueChange={setPeople} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Visible name of the field. |
| `options` | `readonly Choice[]` |  | Each has a unique value, a label, and an optional detail and disabled flag. |
| `value` | `readonly Choice[]` |  | What is chosen now, in the order it was chosen. |
| `onValueChange` | `(choices: Choice[]) => void` |  | Called with the whole new list. |
| `name` | `string` |  | One entry for each choice. Read them with FormData.getAll(name). |
| `placeholder` | `string` | `"Choose"` | Shown while nothing is chosen. |
| `hint, error` | `ReactNode` |  | Help below the field. An error takes its place. |
| `disabled` | `boolean` |  | Locks the field and leaves it out of the form. |
| `messages` | `Partial<Messages>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Goes to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Typing | Searches the list. |
| Arrow keys, Enter | Move through the matches and add or remove one. The list stays open. |
| Backspace | In an empty field, removes the last choice. |
| Left arrow | In an empty field, moves to the choices. Backspace or Delete removes one. |
| Escape | Closes the list and keeps the choices. |

## When to use it

- Several choices from a known list: people, categories, places.

## When not to use it

- One choice. Use Select or Combobox.
- Values that people make up. Use Tag input.
- Up to about five options with room on the page. Use Checkbox for each.

## Good to know

- It has its own label. Do not put it in a Field.
- Disabled options stay visible. Say why in detail.
- Check on the server that every submitted value is allowed.

## Check after installing

- Choose two, close the list, and remove one with its cross.
- Submit a form and confirm that FormData.getAll(name) returns the values.

---

[**Try it live**](https://uihop.com/components/multi-select) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
