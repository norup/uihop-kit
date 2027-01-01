<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Private text

Text in which personal data is covered. Each bar says what kind of thing is under it, so the sentence still makes sense.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/private-text-dark.webp">
  <img alt="Private text, a React component: Text in which personal data is covered. Each bar says what kind of thing is under it, so the sentence still makes sense." src="../../.github/assets/components/private-text-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/private-text.json
```

Adds `components/uihop/private-text.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { PrivateText } from "@/components/uihop/private-text"

export function Message() {
  return <PrivateText text={["Call ", { hidden: "name" }, " at ", { hidden: "phone" }, " before noon."]} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `text` | `string \| (string \| { hidden: PrivateKind })[]` |  | Plain text, or pieces of text with hidden parts between them. Kinds: name, email, phone, address, account, other. |
| `messages` | `Partial<{ name, email, phone, address, account, other, hidden }>` |  | Replaces any text, for example to translate it. |
| `...props` | `ComponentProps<"span">` |  | Everything else goes to the outer element. |

## When to use it

- Logs, support messages or agent runs are read by people who may not see personal data.

## When not to use it

- The person may see the value after a click. Send it only when they ask for it.
- A password field. Use password-input.

## Good to know

- Take the value out on your server. This component only shows that something is missing, and it cannot protect a value that you send.
- Say near the text who may see the hidden parts.
- It works in server components.

## Check after installing

- Look at the data that your server sends and confirm that no hidden value is in it.
- Turn on a screen reader and confirm that it says "name hidden".

---

[**Try it live**](https://uihop.com/components/private-text) · [All components](../../README.md#components) · Group: Data display · Version 0.1.0 · [Source](.)
