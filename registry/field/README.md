<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Field

Connects a label, a hint and an error to one control.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/field-dark.webp">
  <img alt="Field, a React component: Connects a label, a hint and an error to one control." src="../../.github/assets/components/field-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/field.json
```

Adds `components/uihop/field.tsx` to your app. Installs `@base-ui/react@1.10.0`, `lucide-react@1.96.0`.

## Example

```tsx
"use client"

import { useState } from "react"
import { Field } from "@/components/uihop/field"
import { Input } from "@/components/uihop/input"

export function EmailField() {
  const [error, setError] = useState("")
  const check = (email: string) => (/^\S+@\S+\.\S+$/.test(email) ? "" : "Enter an email like ines@example.com.")

  return (
    <Field label="Email" hint="We send the invoice here." error={error}>
      <Input
        name="email"
        type="email"
        onBlur={(event) => setError(check(event.currentTarget.value))}
        onChange={(event) => error && setError(check(event.currentTarget.value))}
      />
    </Field>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Required. The name of the control. |
| `hint` | `ReactNode` |  | Help that is useful before typing. |
| `error` | `ReactNode` |  | What is wrong and what to do next. Takes the place of the hint and marks the control as invalid. |
| `disabled` | `boolean` | `false` | Disables the control inside. |
| `children` | `ReactNode` |  | One Input, Textarea or Select. |
| `...props` | `ComponentProps<"div">` |  | Native props for the wrapper. |

## When to use it

- Every input, textarea and select that needs a visible label.

## When not to use it

- Checkbox, Switch, RadioCards and RadioGroup. They have their own label.

## Good to know

- Do not add id, htmlFor, aria-invalid or aria-describedby. Field sets them.
- Field does not validate. Keep the error in your state, check when the person leaves the field, and check again while they fix it.
- Put one control in each Field.
- Add noValidate to the form if you show your own errors, or the browser shows its own message too.
- Always check the values on the server as well.

## Check after installing

- Click the label and confirm that the control gets the focus.
- Show an error and confirm that the control has aria-invalid and that aria-describedby points to the message.

---

[**Try it live**](https://uihop.com/components/field) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
