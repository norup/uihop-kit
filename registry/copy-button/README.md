<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Copy button

Copies and says so. When the browser refuses, it opens the text already selected, so nobody is stuck.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/copy-button-dark.webp">
  <img alt="Copy button, a React component: Copies and says so. When the browser refuses, it opens the text already selected, so nobody is stuck." src="../../.github/assets/components/copy-button-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/copy-button.json
```

Adds `components/uihop/copy-button.tsx` to your app. Brings along [Button](../button), [Popover](../popover). Installs `lucide-react@1.96.0`.

## Example

```tsx
import { CopyButton } from "@/components/uihop/copy-button"

export function BookingLink() {
  return <CopyButton value="https://yard.example.com/book" label="Copy link" />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` |  | Required. The exact text that is copied. |
| `label` | `string` | `"Copy"` | Say what is copied when several are near each other, such as "Copy IBAN". |
| `iconOnly` | `boolean` | `false` | Shows only the icon. The label is still read aloud. |
| `variant, size, ...props` | `ButtonProps` |  | The same as on button. Secondary and small, or ghost with iconOnly. |
| `messages` | `Partial<{ copied, refused, byHand }>` |  | Replaces any text, for example to translate it. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Enter, Space | Copy. |
| Ctrl+C, Cmd+C | In the panel after a refusal, copy the selected text. The panel closes. |
| Escape | Close the panel. |

## When to use it

- Text that people paste somewhere else, such as a link, an account number or a command.

## When not to use it

- A secret that you show once. Ask people to confirm that they saved it.

## Good to know

- Browsers refuse on pages without https, in some frames and by company rules. The panel handles all of these, so do not add an error toast.
- It must run after a click. Do not copy in an effect.

## Check after installing

- Press it and paste into a field. The text is exactly the same.
- Block the clipboard for the site and press it. A panel opens with the text selected, and Ctrl+C or Cmd+C copies it.

---

[**Try it live**](https://uihop.com/components/copy-button) · [All components](../../README.md#components) · Group: Actions · Version 0.1.0 · [Source](.)
