<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Split button

One usual action, and a menu with other ways to do the same thing.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/split-button-dark.webp">
  <img alt="Split button, a React component: One usual action, and a menu with other ways to do the same thing." src="../../.github/assets/components/split-button-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/split-button.json
```

Adds `components/uihop/split-button.tsx` to your app. Brings along [Button](../button), [Menu](../menu). Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { MenuItem } from "@/components/uihop/menu"
import { SplitButton } from "@/components/uihop/split-button"

export function Send({ send }: { send: (when: "now" | "monday") => void }) {
  return (
    <SplitButton onClick={() => send("now")} menuLabel="Other ways to send" menu={<MenuItem onClick={() => send("monday")}>Send on Monday</MenuItem>}>
      Send invoice
    </SplitButton>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | The usual action. |
| `menu` | `ReactNode` |  | MenuItem elements with the other ways. |
| `menuLabel` | `string` |  | The name of the small button, such as "Other ways to send". |
| `variant` | `"primary" \| "secondary"` | `"primary"` | The look of both buttons. |
| `pending` | `boolean` | `false` | Shows a spinner. Both buttons wait. |
| `disabled` | `boolean` | `false` | Turns both off. |
| `className` | `string` |  | Added to the group. |
| `...props` | `ComponentProps<"button">` |  | Go to the main button, such as onClick and type. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Goes from the action to the menu button. |
| Enter, Space or Down | On the menu button: opens the menu. |
| Escape | Closes the menu. |

## When to use it

- Nine of ten people do the same thing, and the tenth needs a variation.

## When not to use it

- Different actions. Use a button and a menu.
- Two equal choices. Show two buttons.

## Good to know

- The menu holds variations of the same action only. Never put delete there.
- Do not change the main action after a menu choice. People press it without reading.

## Check after installing

- Press the main button while it is pending. Nothing is sent twice, and the menu does not open.
- Open the menu with the keyboard and close it with Escape. The focus returns to the small button.

---

[**Try it live**](https://uihop.com/components/split-button) · [All components](../../README.md#components) · Group: Actions · Version 0.1.0 · [Source](.)
