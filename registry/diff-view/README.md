<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Diff view

Accept a proposed text part by part. Both versions of each change stand in the text as keys, and the one you press becomes the text.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/diff-view-dark.webp">
  <img alt="Diff view, a React component: Accept a proposed text part by part. Both versions of each change stand in the text as keys, and the one you press becomes the text." src="../../.github/assets/components/diff-view-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/diff-view.json
```

Adds `components/uihop/diff-view.tsx`, `components/uihop/diff-rules.ts` to your app. Brings along [Button](../button). Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { DiffView } from "@/components/uihop/diff-view"

export function NoteProposal({ note, proposal, writing, save }: { note: string; proposal: string; writing: boolean; save: (text: string) => Promise<void> }) {
  return <DiffView before={note} after={proposal} status={writing ? "writing" : "ready"} onApply={save} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `before` | `string` |  | The text as it is now. |
| `after` | `string` |  | The proposed text. It is shown as text, never as HTML. |
| `status` | `"writing" \| "stopped" \| "ready"` | `"ready"` | writing shows the proposal as it grows, without choices. stopped offers only the whole sentences that arrived, and the rest of the old text stays. |
| `onApply` | `(text, { accepted, kept }) => Promise<unknown> \| void` |  | Gets the text exactly as the person decided it. Throw an Error with a readable message when it did not work. Without it, the changes can only be read. |
| `messages` | `Partial<{ label, hint, change, before, after, leaveOut, remove, sameLine, newLine, removed, added, keepRest, takeRest, undo, left, ready, apply, applyNothing, numbers, failed, writing, stopped, same, empty }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Goes to the next change. |
| Arrow keys | Choose the old or the proposed words. |
| Space | Chooses the words. On chosen words, opens the change again. |
| Enter or Space | On the main button: goes to the next open change, or saves when all are decided. |

## When to use it

- An assistant proposes a new version of a text that belongs to a person, such as a note, an email or a contract part.

## When not to use it

- Two people changed the same record. Use conflict-notice.
- Source code. This compares sentences and has no line numbers.

## Good to know

- While a replaced number is open, such as a date or a price, a line above the buttons says so. Do not hide it.
- Remove the component or pass the saved text as before after onApply has succeeded. It does not close itself.
- Differences in spaces alone are not shown, and the old spacing stays. A new line or paragraph is a change.
- When the model stops early or the connection breaks, pass status "stopped". With "ready", the missing end looks like text that should be deleted.
- A choice belongs to its words. If before or after changes, choices for parts that stay the same are kept.
- On the server, check that the stored text is still the one in before. If not, refuse and compare again.

## Check after installing

- Accept one change, keep another and confirm that the saved text has exactly these words.
- Press chosen words again and confirm that both versions return.
- Pass half of a proposal with status "stopped" and confirm that the end of the old text is not offered for removal.
- Make onApply fail and confirm that the choices stay.

---

[**Try it live**](https://uihop.com/components/diff-view) · [All components](../../README.md#components) · Group: AI workspace · Version 0.1.0 · [Source](.)
