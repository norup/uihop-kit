<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Conflict notice

Someone else saved a change first. Compares both versions word by word and lets the person choose for each field, or keep both texts.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/conflict-notice-dark.webp">
  <img alt="Conflict notice, a React component: Someone else saved a change first. Compares both versions word by word and lets the person choose for each field, or keep both texts." src="../../.github/assets/components/conflict-notice-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/conflict-notice.json
```

Adds `components/uihop/conflict-notice.tsx`, `lib/compare-words.ts` to your app. Brings along [Button](../button). Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { ConflictNotice, type ConflictField } from "@/components/uihop/conflict-notice"

export function BookingConflict({ fields, save }: { fields: ConflictField[]; save: (values: Record<string, string>) => Promise<void> }) {
  return <ConflictNotice person="Aya" when="4 minutes ago" fields={fields} onSave={save} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `person` | `string` |  | Who saved the other version. |
| `when` | `ReactNode` |  | When they saved it, such as "4 minutes ago". |
| `fields` | `{ id, label, mine, theirs, canKeepBoth? }[]` |  | Only the fields where both versions differ, as text people can read. canKeepBoth is for long text: theirs, then the sentences that only mine has. |
| `onSave` | `(values, choices) => Promise<unknown> \| void` |  | Gets the resulting text and the choice for each field id. Throw an Error with a readable message when it did not work. |
| `messages` | `Partial<{ title, description, mine, theirs, both, allMine, allTheirs, empty, again, copy, copied, notCopied, save, left, failed }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Arrow keys | Choose a version of the field. |
| Tab | Goes to the next field. |
| Enter or Space | Saves. If a choice is missing, focus goes to that field. |

## When to use it

- A save was refused because someone else saved the same record first.

## When not to use it

- The changes touch different fields. Join them without a question and say so.
- Two people type in one text at the same time. That needs live editing.

## Good to know

- Find the conflict on the server: send the version number that the person started from, and refuse the save when a newer one exists.
- Send the new version number with the result. If someone saved again, refuse again and pass the new fields. Choices for fields that did not change stay.
- Keep the form and its text on the page until onSave has succeeded.
- values has readable text. For a select or a date, use choices to pick the real value.
- Nothing is chosen at the start on purpose. Do not preselect a side.

## Check after installing

- Open one record in two windows, save different text in both and confirm that the second one shows both texts.
- Choose the other version of a long text and confirm that your own text can be copied.
- Make the save fail and confirm that the choices stay.

---

[**Try it live**](https://uihop.com/components/conflict-notice) · [All components](../../README.md#components) · Group: Feedback · Version 0.1.0 · [Source](.)
