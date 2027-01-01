<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Switch

Turns a setting on or off at once.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/switch-dark.webp">
  <img alt="Switch, a React component: Turns a setting on or off at once." src="../../.github/assets/components/switch-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/switch.json
```

Adds `components/uihop/switch.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
"use client"

import { useState } from "react"
import { Switch } from "@/components/uihop/switch"

export function ReminderSetting({ save }: { save: (on: boolean) => Promise<void> }) {
  const [on, setOn] = useState(true)
  const [error, setError] = useState("")

  async function change(next: boolean) {
    setOn(next)
    setError("")
    try {
      await save(next)
    } catch {
      setOn(!next)
      setError("Not saved. Check your connection and try again.")
    }
  }

  return (
    <>
      <Switch label="Launch reminders" description="Email the owner two days before." checked={on} onCheckedChange={change} />
      <p role="status" className="text-sm text-destructive">{error}</p>
    </>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Text on the left. Without it, pass aria-label. |
| `description` | `ReactNode` |  | What happens when it is on. Shown only together with a label. |
| `checked` | `boolean` |  | The state when you control it. |
| `defaultChecked` | `boolean` | `false` | The first state when you do not control it. |
| `onCheckedChange` | `(checked: boolean) => void` |  | Called with the new state. |
| `className` | `string` |  | Goes to the wrapper. |
| `...props` | `ComponentProps<"input">` |  | Other native input props except type, size and role, including ref. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Space | Turns the setting on or off. |

## When to use it

- A setting that applies as soon as it changes.

## When not to use it

- A choice that is saved later with a button. Use Checkbox.
- Dangerous changes that need a confirmation.

## Good to know

- Save in onCheckedChange. If saving fails, put the old state back and say so.
- Write the label so that it is true when the switch is on. Do not change the label with the state.
- Do not wrap it in a Field. It has its own label.

## Check after installing

- Press Space and confirm that the setting changes.
- Confirm that a failed save puts the switch back and says why.

---

[**Try it live**](https://uihop.com/components/switch) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
