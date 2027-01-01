<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Tag

A word that people gave to a thing. Plain, removable, or a key that filters.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/tag-dark.webp">
  <img alt="Tag, a React component: A word that people gave to a thing. Plain, removable, or a key that filters." src="../../.github/assets/components/tag-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/tag.json
```

Adds `components/uihop/tag.tsx` to your app. Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"

import { useState } from "react"
import { Tag } from "@/components/uihop/tag"

export function WoodenOnly() {
  const [wooden, setWooden] = useState(false)
  return <Tag label="Wooden" pressed={wooden} onPressedChange={setWooden} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | Required. The word itself. |
| `onRemove` | `() => void` |  | Shows a remove button. |
| `removeLabel` | `(label: string) => string` | `"Remove …"` | The name of that button. |
| `pressed, onPressedChange` | `boolean, (pressed: boolean) => void` |  | Makes the tag a filter. A pressed one stays down. Not together with onRemove. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Move between tags that do something. |
| Enter, Space | Press the filter, or remove the tag. The focus moves to the next tag. |

## When to use it

- Words that people choose themselves, such as "Wooden" or "Regular customer".
- Filtering a list by those words.

## When not to use it

- A state that the system decides, such as Paid or Failed. Use badge, which adds a shape to the word.
- Typing new tags in a form. Use tag-input.
- One choice of a few. Use radio-group or tabs.

## Good to know

- Put several in a ul, or in a div with role="group" and a name. Removing then moves the focus to a neighbour.
- After the last tag is removed, move the focus yourself.

## Check after installing

- Remove a tag with the keyboard. The focus is on the next one.
- Press a filter. A screen reader says that it is pressed.

---

[**Try it live**](https://uihop.com/components/tag) · [All components](../../README.md#components) · Group: Data display · Version 0.1.0 · [Source](.)
