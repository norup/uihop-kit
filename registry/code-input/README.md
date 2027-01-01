<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Code input

A one-time code typed on keys that stay down. Paste and phone autofill work, because there is one real input.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/code-input-dark.webp">
  <img alt="Code input, a React component: A one-time code typed on keys that stay down. Paste and phone autofill work, because there is one real input." src="../../.github/assets/components/code-input-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/code-input.json
```

Adds `components/uihop/code-input.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
"use client"
import { CodeInput } from "@/components/uihop/code-input"

export function ConfirmCode({ check }: { check: (code: string) => void }) {
  return <CodeInput name="code" autoFocus onComplete={check} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `length` | `number` | `6` | How many digits. |
| `value` | `string` |  | Digits only. Leave it out to let the component keep the value. |
| `onValueChange` | `(code: string) => void` |  | Called after every change. |
| `onComplete` | `(code: string) => void` |  | Called each time the last digit is filled in. |
| `aria-invalid` | `boolean` |  | Shows that the code was refused. |

## Keyboard

| Keys | What happens |
| --- | --- |
| 0 to 9 | Fills the next key. |
| Backspace | Clears the last digit. |

## When to use it

- A short numeric code from an email, a message or an authenticator app.

## When not to use it

- Codes with letters. Use an input.
- Passwords.

## Good to know

- Clear the value after a wrong code, so the person can type again at once.
- Do not split it into one input for each digit. That breaks paste, autofill and screen readers.
- Limit attempts on the server. Six digits can be guessed.

## Check after installing

- Paste a code with spaces and confirm that all digits arrive.
- Open the page on a phone and confirm that the numeric keyboard appears.

---

[**Try it live**](https://uihop.com/components/code-input) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
