<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Autocomplete

A text field that suggests while people type and accepts anything they write. Old answers never replace newer ones, and a failed search never blocks the form.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/autocomplete-dark.webp">
  <img alt="Autocomplete, a React component: A text field that suggests while people type and accepts anything they write. Old answers never replace newer ones, and a failed search never blocks the form." src="../../.github/assets/components/autocomplete-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/autocomplete.json
```

Adds `components/uihop/autocomplete.tsx`, `components/uihop/text-match.ts` to your app. Brings along [Input](../input). Installs `@base-ui/react@1.10.0`.

## Example

```tsx
"use client"
import { useState } from "react"
import { Autocomplete } from "@/components/uihop/autocomplete"
import { Field } from "@/components/uihop/field"

export function HomePort() {
  const [port, setPort] = useState("")
  return (
    <Field label="Home port">
      <Autocomplete name="port" value={port} onValueChange={setPort} suggestions={["Bergen", "Göteborg", "Halden"]} />
    </Field>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` |  | The text in the field. |
| `onValueChange` | `(text: string) => void` |  | Called for typing and for a chosen suggestion. |
| `suggestions` | `string[] \| ((text: string, signal: AbortSignal) => Promise<string[]>)` |  | A list to look in, or a function that asks your server. The first eight are shown. |
| `messages` | `Partial<{ loading: string; empty: string; failed: string; found: (count: number) => string }>` |  | Replaces any text, for example to translate it. |
| `name, placeholder, required, disabled, start, end` | `InputProps` |  | Everything else goes to Input. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Down and Up | Move through the suggestions. |
| Enter | Use the highlighted suggestion. With none highlighted, submit the form with the typed text. |
| Escape | Close the list and keep the text. |
| Tab | Keep the text and go to the next field. |

## When to use it

- Any text is a valid answer, and suggestions only save typing: a town, a job title, an engine model.

## When not to use it

- The answer must be one from a list, or you need its id. Use combobox: it keeps a choice, this keeps text.
- Several entries. Use tag-input or multi-select.
- Search with results on the page. Use search-input.

## Good to know

- The value is plain text. Do not look up a record by it, and do not refuse text that is not in the suggestions.
- The function is called 150ms after the last key. Waiting for a pause and ignoring old answers are already done, so do not add your own.
- Throw an error when the request fails. The field then says so and stays usable, and the next key tries again.
- Your own list is searched without case or accents. Rows from a function are shown as they come, so the server decides what fits and in which order.
- Put it inside Field, or give it an aria-label.

## Check after installing

- Make the answer for "h" slower than the one for "ha", type "ha", and confirm that the list never goes back.
- Type text without a suggestion, press Enter, and confirm that the form gets exactly that text.
- Make the function throw and confirm that the field can still be used.

---

[**Try it live**](https://uihop.com/components/autocomplete) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
