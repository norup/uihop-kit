<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Suggestions

Good first questions for someone in front of an empty message field.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/suggestions-dark.webp">
  <img alt="Suggestions, a React component: Good first questions for someone in front of an empty message field." src="../../.github/assets/components/suggestions-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/suggestions.json
```

Adds `components/uihop/suggestions.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
"use client"
import { useState } from "react"
import { Suggestions } from "@/components/uihop/suggestions"

export function FirstQuestion() {
  const [text, setText] = useState("")
  return (
    <>
      {!text && <Suggestions questions={["Which boats leave this week?", "Who is free on Thursday?"]} onPick={setText} />}
      <textarea aria-label="Your question" value={text} onChange={(event) => setText(event.target.value)} />
    </>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `questions` | `readonly string[]` |  | Two to four full questions that the agent can really answer. Each one only once. |
| `onPick` | `(question: string) => void` |  | Put the question into the message field. |
| `title` | `string` |  | The words above the questions. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Goes through the questions. |
| Enter or Space | Picks the question. |

## When to use it

- The first message of a conversation.

## When not to use it

- After every answer. It takes attention from the answer.

## Good to know

- Use names and dates from this person's own data. General questions help nobody.
- Put the question into the field and move the focus there. Do not send it, so the person can change it.
- Never suggest something the agent cannot do or this person may not see.

## Check after installing

- Pick a question. It is in the field, the focus is there, and nothing was sent.
- Ask each suggested question. The agent gives a useful answer.

---

[**Try it live**](https://uihop.com/components/suggestions) · [All components](../../README.md#components) · Group: AI workspace · Version 0.1.0 · [Source](.)
