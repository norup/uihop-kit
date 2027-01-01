<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Checkbox

A native checkbox with a label, a description and a dash for partly selected lists.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/checkbox-dark.webp">
  <img alt="Checkbox, a React component: A native checkbox with a label, a description and a dash for partly selected lists." src="../../.github/assets/components/checkbox-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/checkbox.json
```

Adds `components/uihop/checkbox.tsx` to your app. Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"

import { useState } from "react"
import { Checkbox } from "@/components/uihop/checkbox"

const boats = ["Sleipner", "Marlin", "Tove"]

export function BoatList() {
  const [chosen, setChosen] = useState<string[]>(["Marlin"])

  return (
    <div className="grid gap-3">
      <Checkbox
        label="All boats"
        checked={chosen.length === boats.length}
        indeterminate={chosen.length > 0 && chosen.length < boats.length}
        onCheckedChange={(on) => setChosen(on ? boats : [])}
      />
      {boats.map((boat) => (
        <Checkbox
          key={boat}
          className="ml-7"
          label={boat}
          checked={chosen.includes(boat)}
          onCheckedChange={(on) => setChosen((now) => (on ? [...now, boat] : now.filter((name) => name !== boat)))}
        />
      ))}
    </div>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Text beside the box. Without it, pass aria-label. |
| `description` | `ReactNode` |  | A second line. Shown only together with a label. |
| `indeterminate` | `boolean` | `false` | Shows a dash. Use it for a parent when only some of its rows are ticked. |
| `checked` | `boolean` |  | The state when you control it. |
| `defaultChecked` | `boolean` | `false` | The first state when you do not control it. |
| `onCheckedChange` | `(checked: boolean) => void` |  | Called with the new state. |
| `className` | `string` |  | Goes to the wrapper. |
| `...props` | `ComponentProps<"input">` |  | Other native input props except ref, type and size: name, value, required, disabled. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Space | Ticks or clears the box. |

## When to use it

- Choosing any number of items.
- Agreeing to something before a form is sent.

## When not to use it

- A setting that applies at once. Use Switch.
- Choosing exactly one item. Use RadioGroup, RadioCards or Select.

## Good to know

- In a table row leave out label and pass aria-label with the name of the row.
- Do not wrap it in a Field. It has its own label.
- As in HTML, a form gets nothing for a box that is not ticked. A ticked box without a value sends on.
- The dash is only visual state. It is not sent with a form, and it appears after the page is interactive.

## Check after installing

- Tick some rows of a list and confirm that the parent shows a dash.
- Click the label and confirm that the box changes.
- Submit a form and confirm that only a ticked box is sent.

---

[**Try it live**](https://uihop.com/components/checkbox) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
