<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Message

One question or answer. A small key at the end is down when the answer is complete, and a cut shows where a stopped one ends.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/message-dark.webp">
  <img alt="Message, a React component: One question or answer. A small key at the end is down when the answer is complete, and a cut shows where a stopped one ends." src="../../.github/assets/components/message-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/message.json
```

Adds `components/uihop/message.tsx` to your app. Brings along [Button](../button), [Textarea](../textarea). Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { Message } from "@/components/uihop/message"

type Answer = { text: string; status: "writing" | "done" | "stopped" | "failed"; error?: string }

export function Exchange({ question, answer, ask, stop, resume }: {
  question: string
  answer: Answer
  ask: (question: string) => Promise<void>
  stop: () => void
  resume: () => Promise<void>
}) {
  return (
    <div className="grid gap-7">
      <Message from="person" text={question} onEdit={ask} />
      <Message from="assistant" {...answer} onStop={stop} onContinue={resume} onRetry={() => ask(question)} />
    </div>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `from` | `"person" \| "assistant"` |  | Who wrote it. |
| `text` | `string` |  | Shown as text, never as HTML. Copy uses it too. |
| `children` | `ReactNode` |  | Shown instead of text, for example the answer inside Sources. |
| `status` | `"writing" \| "done" \| "stopped" \| "failed"` | `"done"` | stopped: the person stopped it. failed: the answer broke off, or a question was not sent. |
| `error` | `ReactNode` |  | After a failure: why, in words people can read. |
| `name` | `string` |  | The name above the text. Without it: You or Assistant. |
| `time` | `ReactNode` |  | When it was written, such as "09:41". |
| `onEdit` | `(text) => Promise<unknown> \| void` |  | Only for questions. Sends the changed text. Throw an Error with a readable message when it did not work, and the typed text stays. |
| `onRetry` | `() => Promise<unknown> \| void` |  | Shows Try again, except while writing. |
| `onContinue` | `() => Promise<unknown> \| void` |  | Shows Continue after a stop or a failure with some text. |
| `onStop` | `() => Promise<unknown> \| void` |  | Shows Stop while writing. |
| `messages` | `Partial<{ you, assistant, starting, writing, ready, stopped, failed, notSent, empty, copy, copied, notCopied, edit, editLabel, editHint, ask, cancel, retry, resume, stop, showAll, showLess, actionFailed }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Goes through the actions. |
| Ctrl+Enter or Cmd+Enter | Sends the changed question. |
| Escape | Leaves the editor when nothing was changed. |

## When to use it

- A conversation, or one answer from a model inside a page.

## When not to use it

- Messages between people. They need avatars, delivery states and replies.
- A short result of a tool. Show the result itself.

## Good to know

- Set status to "done" only when the model says that it finished. If it hit a length limit, use "stopped", so nobody takes half an answer for a whole one.
- text is plain text. Markdown signs stay visible. Render Markdown yourself without raw HTML and pass it as children, together with text for Copy.
- The text is not a live region. Screen readers hear that the answer began and how it ended. Do not wrap it in aria-live.
- The words say that a new answer replaces the old one after an edit. Change messages.editHint if your app keeps both.
- Give each message a stable key, so the focus and an open editor survive while the answer grows.

## Check after installing

- Stop an answer in the middle and confirm that the cut and Continue are visible and the focus is not lost.
- Pass <b>text</b> and confirm that the signs are visible and nothing is bold.
- Edit a question, make onEdit fail and confirm that the typed text stays.

---

[**Try it live**](https://uihop.com/components/message) · [All components](../../README.md#components) · Group: AI workspace · Version 0.1.0 · [Source](.)
