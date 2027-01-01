<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Combobox

Search a list and choose one result. Closing the list keeps the previous choice.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/combobox-dark.webp">
  <img alt="Combobox, a React component: Search a list and choose one result. Closing the list keeps the previous choice." src="../../.github/assets/components/combobox-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/combobox.json
```

Adds `components/uihop/combobox.tsx` to your app. Installs `lucide-react@1.96.0`, `@base-ui/react@1.10.0`.

## Example

```tsx
"use client"
import { useState } from "react"
import { Combobox, type Choice } from "@/components/uihop/combobox"

export function Boat() {
  const [boat, choose] = useState<Choice | null>(null)
  return <Combobox label="Boat" options={[{ value: "1", label: "Sleipner" }]} value={boat} onValueChange={choose} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | Visible control name. |
| `options` | `readonly Choice[]` |  | Each has a unique value, label and optional detail and disabled flag. |
| `value` | `Choice \| null` |  | Current selection. |
| `onValueChange` | `(item: Choice \| null) => void` |  | Update the selected item. |
| `onSearch` | `(query: string) => void` |  | Supply filtered results when provided. |
| `loading` | `boolean` |  | Show a search in progress and hide stale results. |
| `empty, placeholder, name` | `string` |  | Empty result, initial label and form field name. |
| `disabled` | `boolean` |  | Prevent selection. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Enter | Open the search or choose the highlighted result. |
| Arrow keys | Move through matches. |
| Escape | Close without changing the choice. |

## When to use it

- One choice in a long list.

## When not to use it

- Free-form entries. Use Tag input instead.

## Good to know

- For remote results, debounce queries in the parent and ignore stale replies. Submit the value and verify it against allowed options.

## Check after installing

- Search a name, select it, then search again and cancel.
- Try an unavailable option and a query with no results.

---

[**Try it live**](https://uihop.com/components/combobox) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
