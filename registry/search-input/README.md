<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Search input

A search field that empties with one press, takes a shortcut and shows quietly that a search is running.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/search-input-dark.webp">
  <img alt="Search input, a React component: A search field that empties with one press, takes a shortcut and shows quietly that a search is running." src="../../.github/assets/components/search-input-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/search-input.json
```

Adds `components/uihop/search-input.tsx` to your app. Brings along [Input](../input). Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { useState } from "react"
import { SearchInput } from "@/components/uihop/search-input"

export function BoatSearch() {
  const [text, setText] = useState("")
  return <SearchInput aria-label="Search boats" placeholder="Search boats" value={text} onValueChange={setText} shortcut="/" />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` |  | The text. |
| `onValueChange` | `(value: string) => void` |  | Called for every change, and with an empty string when it is cleared. |
| `searching` | `boolean` | `false` | A search is running. The lens turns, but only when the answer takes longer than a moment. |
| `shortcut` | `string` |  | One character, such as "/", that moves focus here. It is ignored while people type somewhere else or a dialog is open. |
| `messages` | `Partial<Messages>` |  | Replaces any text, for example to translate it. |
| `...props` | `InputProps` |  | Every other prop of Input except type, start and end. className goes to the box. |

## Keyboard

| Keys | What happens |
| --- | --- |
| The shortcut | Moves focus to the field and selects the text. |
| Escape | Empties the field. In an empty field it does nothing, so a dialog around it can close. |

## When to use it

- Text that filters a list or finds a record.

## When not to use it

- Choosing one value from a list. Use Combobox.
- Jumping to pages and actions. Use Command menu.

## Good to know

- Give it an aria-label, or put it in a Field.
- It does not search. Wait about 200 ms after the last change in the parent, and ignore answers to older text.
- Keep the old results on screen while searching is true.
- Say the number of results in an element with role="status" next to the results.

## Check after installing

- Type, press Escape, and confirm that the field is empty and still has focus.
- Press the shortcut on the page, then inside another text field. Only the first one moves focus.

---

[**Try it live**](https://uihop.com/components/search-input) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
