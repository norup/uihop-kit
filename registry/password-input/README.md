<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Password input

Reveal a password briefly and show a local strength estimate for new passwords.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/password-input-dark.webp">
  <img alt="Password input, a React component: Reveal a password briefly and show a local strength estimate for new passwords." src="../../.github/assets/components/password-input-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/password-input.json
```

Adds `components/uihop/password-input.tsx` to your app. Brings along [Input](../input). Installs `lucide-react@1.96.0`.

## Example

```tsx
import { PasswordInput } from "@/components/uihop/password-input"

export function Password() {
  return <><label htmlFor="password">Password</label>
    <PasswordInput id="password" name="password" autoComplete="current-password" /></>
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `autoComplete` | `"current-password" \| "new-password"` |  | Required hint for the password manager. |
| `strength` | `{ level: 1 \| 2 \| 3 \| 4; label: string }` |  | Optional local estimate for a new password. |
| `Input props` | `InputProps` |  | Native input props including name, id, required, disabled and minLength. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Move between the field and visibility button. Leaving the control hides the password. |
| Space | Toggle visibility on the button. |

## When to use it

- Password entry with autofill and paste.

## When not to use it

- One-time codes. Use Code input.

## Good to know

- Keep passwords out of logs, analytics and storage. The demo shows length only. Enforce the actual policy on the server.

## Check after installing

- Paste a sample, reveal it, then move focus out.
- Check the meter only appears for new passwords.

---

[**Try it live**](https://uihop.com/components/password-input) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
