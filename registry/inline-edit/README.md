<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Inline edit

Edit text in its place. A save that fails keeps what people typed.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/inline-edit-dark.webp">
  <img alt="Inline edit, a React component: Edit text in its place. A save that fails keeps what people typed." src="../../.github/assets/components/inline-edit-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/inline-edit.json
```

Adds `components/uihop/inline-edit.tsx` to your app. Brings along [Button](../button), [Input](../input), [Textarea](../textarea). Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { InlineEdit } from "@/components/uihop/inline-edit"
import { renameBoat } from "./actions" // Yours: (name) => Promise. It throws when it fails.

export function BoatName({ name }: { name: string }) {
  return <InlineEdit label="Boat" value={name} onSave={renameBoat} validate={(text) => (text ? undefined : "A boat needs a name.")} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | Visible name above the text. |
| `value` | `string` |  | The saved text. |
| `onSave` | `(value: string) => Promise<unknown>` |  | Saves the text, without spaces at the ends. Throw an Error with a message that people can read, and the field stays open with their text. |
| `validate` | `(value: string) => string \| undefined` |  | Returns what to correct. Nothing is sent until it returns undefined. |
| `placeholder` | `string` | `"Add text"` | Shown when there is no text. |
| `multiline` | `boolean` | `false` | For text of several lines. |
| `messages` | `Partial<Messages>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Goes to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Enter | Opens the field. In a field of one line, saves. |
| Ctrl or Command with Enter | Saves text of several lines. |
| Escape | Cancels and shows the saved text again. Ignored while saving. |

## When to use it

- One text on a page that people mostly read, such as a name or a note.

## When not to use it

- Several fields that belong together. Use a form with one Save button.
- People who may not edit. Show plain text.

## Good to know

- Clicking elsewhere does not save or cancel, so nothing happens by accident.
- The new text is shown right after onSave succeeds, even before value changes.
- If value changes while someone is editing, their text stays and a line says so.
- A Server Action hides its error messages in production. Return the problem and throw the Error in the browser.
- Check the text and the access on the server.

## Check after installing

- Make onSave fail once. The field stays open with the typed text and the reason, and Save works again.
- Open it, change the text and press Escape. The saved text is back and has focus.

---

[**Try it live**](https://uihop.com/components/inline-edit) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
