<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Answer feedback

Helpful or not, in one press. Only a bad answer asks why, right under it and without a dialog.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/answer-feedback-dark.webp">
  <img alt="Answer feedback, a React component: Helpful or not, in one press. Only a bad answer asks why, right under it and without a dialog." src="../../.github/assets/components/answer-feedback-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/answer-feedback.json
```

Adds `components/uihop/answer-feedback.tsx` to your app. Brings along [Button](../button), [Field](../field), [Textarea](../textarea). Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { AnswerFeedback, type AnswerFeedbackValue } from "@/components/uihop/answer-feedback"

export function Rate({ save }: { save: (value: AnswerFeedbackValue) => Promise<void> }) {
  return <AnswerFeedback onSend={save} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `onSend` | `(value: { helpful, reasons, note }) => Promise<unknown> \| void` |  | Called at the first press, and again with the reasons. Throw an Error with a readable message when it did not work. |
| `reasons` | `readonly string[]` |  | What can be wrong with an answer here. |
| `defaultHelpful` | `boolean` |  | What this person said on an earlier visit. |
| `messages` | `Partial<{ question, yes, no, why, note, send, thanks, noted, failed }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Enter or Space | Presses Helpful or Not helpful, or chooses a reason. |
| Tab | Goes through the reasons, the note and Send. |

## When to use it

- Under a finished answer of an agent.

## When not to use it

- While the answer is still being written.
- A rating of a person.

## Good to know

- Store one value for each person and answer. Every call replaces the earlier one.
- The reasons are the visible words. If you translate them, map them to fixed names on your server.
- Say in your privacy notes who reads the note.

## Check after installing

- Press Not helpful and leave the page. The answer is stored without a reason.
- Make sending fail. The earlier choice and the written note stay.

---

[**Try it live**](https://uihop.com/components/answer-feedback) · [All components](../../README.md#components) · Group: AI workspace · Version 0.1.0 · [Source](.)
