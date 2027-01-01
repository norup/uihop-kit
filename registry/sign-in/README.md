<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Sign in

One form for new and returning people. They enter an email address, then a six-digit code. No password.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/sign-in-dark.webp">
  <img alt="Sign in, a React component: One form for new and returning people. They enter an email address, then a six-digit code. No password." src="../../.github/assets/components/sign-in-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/sign-in.json
```

Adds `components/sign-in/sign-in.tsx`, `components/sign-in/demo-sign-in-api.ts` to your app. Brings along [Button](../button), [Code input](../code-input), [Field](../field), [Input](../input). Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
"use client"
import { useState } from "react"

import { createDemoSignInApi } from "@/components/sign-in/demo-sign-in-api"
import { SignIn } from "@/components/sign-in/sign-in"

export default function SignInPage() {
  const [api] = useState(() => createDemoSignInApi())
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <SignIn api={api} onDone={() => window.location.assign("/")} />
    </main>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `api` | `SignInApi` |  | Your server calls: sendCode and verifyCode. Throw an Error with a message people can read. |
| `onDone` | `() => void` |  | Called when the session has started. |
| `title` | `string` | `"Sign in"` | The page heading. |
| `description` | `ReactNode` |  | One sentence under the heading. |
| `providers` | `{ label: string; href: string; icon?: ReactNode }[]` | `[]` | Links to other ways to sign in. |
| `error` | `string` |  | An error to show when the page opens, for example after a cancelled GitHub sign-in. |
| `footer` | `ReactNode` |  | Terms and privacy links. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Enter | Sends the code, or checks it. |
| Tab | Moves through the field, buttons and links. |

## When to use it

- People sign in from time to time and always have their email.
- You do not want to store passwords.

## When not to use it

- People sign in many times a day on shared computers.
- Company sign-in is required.

## Good to know

- Replace demo-sign-in-api.ts. It accepts 123456 and is not safe for real accounts.
- Create the code on the server, let it work once, and make it expire.
- Limit how often a code can be sent and tried, for each address and each visitor.
- Give the same answer for new and known addresses, so nobody can find out who has an account.
- Keep the session in an HttpOnly cookie. Do not put it in localStorage.
- Allow only paths on your own site when you send people to a next page.

## Check after installing

- Replace demo-sign-in-api.ts with calls to your server.
- Try a wrong code and confirm that you can type again at once.
- Use the same code twice and confirm that the second time fails.
- Sign in with a new and a known address and confirm that the answers look the same.
- Confirm that page scripts cannot read the session cookie.

---

[**Try it live**](https://uihop.com/components/sign-in) · [All components](../../README.md#components) · Group: Account · Version 0.1.0 · [Source](.)
