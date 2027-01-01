<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Session ended

Sign in again on top of the page, without losing what was typed. Shows the person their own last words.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/session-ended-dark.webp">
  <img alt="Session ended, a React component: Sign in again on top of the page, without losing what was typed. Shows the person their own last words." src="../../.github/assets/components/session-ended-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/session-ended.json
```

Adds `components/uihop/session-ended.tsx` to your app. Brings along [Button](../button), [Dialog](../dialog), [Field](../field), [Password input](../password-input). Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
"use client"
import { useState } from "react"
import { SessionEnded } from "@/components/uihop/session-ended"

export function Notes({ account, save, signIn }: { account: string; save: (text: string) => Promise<{ signedOut: boolean }>; signIn: (password: string) => Promise<void> }) {
  const [text, setText] = useState("")
  const [ended, setEnded] = useState(false)
  const store = async () => setEnded((await save(text)).signedOut)
  return (
    <>
      <textarea aria-label="Notes" value={text} onChange={(event) => setText(event.target.value)} />
      <button onClick={store}>Save</button>
      <SessionEnded
        open={ended}
        onClose={() => setEnded(false)}
        account={account}
        kept={text ? { label: "Notes", text } : undefined}
        onSignIn={async (password) => { await signIn(password); await store() }}
      />
    </>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `open` | `boolean` |  | Open it when the server answers that the session has ended. |
| `onClose` | `() => void` |  | The person put it away to read or copy something. Open it again at the next refused request. |
| `account` | `string` |  | The email or name they were signed in with. |
| `kept` | `{ label: string; text: string }` |  | What is not saved yet. Its last words are shown. Leave it out when nothing waits, or when the text is private. |
| `provider` | `string` |  | The name of an outside sign-in. It takes the place of the password field. |
| `onSignIn` | `(password: string) => Promise<unknown> \| void` |  | Signs in again without leaving the page. Throw an Error with a readable message when it did not work. |
| `children` | `ReactNode` |  | Another way in, such as a link for a forgotten password that opens in a new tab. |
| `messages` | `Partial<{ title, kept, nothing, password, missing, signIn, signInWith, later, failed }>` |  | Replaces any text, for example to translate it. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Goes from the panel to the password, then to Sign in. |
| Enter | Signs in, when the focus is in the password field. |
| Escape | Puts the panel away. The page and its text stay. |

## When to use it

- The server refuses a request because the session has ended, while a page with work is open.

## When not to use it

- The first visit to a page. Use a sign-in page.
- A person who may not see the page. Use permission-notice.

## Good to know

- Never send the person to another page first. The text is kept only because this page stays open. If you must leave it, store a draft before.
- After signing in, repeat the request that was refused, then set open to false.
- Check that the same account signed in. If it is another one, do not save the old text into it. Reload the page.
- With provider, open the sign-in window directly in onSignIn, before any await, or the browser blocks it.
- If the person signed in again in another tab, set open to false.
- The first focus is on the panel, not on the password field, because people may be typing when it opens. Do not change this.

## Check after installing

- Type a text, let the session end, save, sign in again and confirm that the whole text is saved.
- Keep typing while the panel opens. Nothing lands in the password field.
- Use a wrong password. The panel stays, says so, and the text is still there.

---

[**Try it live**](https://uihop.com/components/session-ended) · [All components](../../README.md#components) · Group: Feedback · Version 0.1.0 · [Source](.)
