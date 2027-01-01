<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Textarea

Longer text, with an option to grow while typing.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/textarea-dark.webp">
  <img alt="Textarea, a React component: Longer text, with an option to grow while typing." src="../../.github/assets/components/textarea-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/textarea.json
```

Adds `components/uihop/textarea.tsx` to your app. Installs `@base-ui/react@1.10.0`.

## Example

```tsx
import { Field } from "@/components/uihop/field"
import { Textarea } from "@/components/uihop/textarea"

export function NoteField() {
  return (
    <Field label="Note for the yard" hint="Only your team sees this.">
      <Textarea name="note" rows={2} autoGrow />
    </Field>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `rows` | `number` | `3` | Visible lines when empty. |
| `autoGrow` | `boolean` | `false` | Grows with the text up to 20rem, then scrolls. Uses the CSS property field-sizing. Browsers without it keep the height from rows. |
| `...props` | `ComponentProps<"textarea">` |  | Every native textarea prop, including ref. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Enter | Adds a line. |
| Tab | Moves to the next control. |

## When to use it

- Notes, messages and descriptions.

## When not to use it

- One line of text. Use Input.
- Text with formatting.

## Good to know

- Put it in a Field, or give it an aria-label.
- With autoGrow the person cannot resize the box by hand.
- If there is a limit, show how much is left and let the person go over it, then explain. Do not cut pasted text with maxLength.

## Check after installing

- Set autoGrow, type more lines than rows, and confirm that the box grows and then scrolls.

---

[**Try it live**](https://uihop.com/components/textarea) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
