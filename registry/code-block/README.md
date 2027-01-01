<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Code block

Code to read and take, with a copy button and marked lines. No highlighting library.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/code-block-dark.webp">
  <img alt="Code block, a React component: Code to read and take, with a copy button and marked lines. No highlighting library." src="../../.github/assets/components/code-block-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/code-block.json
```

Adds `components/uihop/code-block.tsx` to your app. Brings along [Copy button](../copy-button). Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { CodeBlock } from "@/components/uihop/code-block"

export function Install() {
  return <CodeBlock title="Terminal" code="npm install" />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `code` | `string` |  | Required. Plain text, shown and copied exactly as it is. |
| `title` | `string` |  | Required. The file name, or where to run it. |
| `marked` | `number[]` |  | The lines to look at, counted from 1. |
| `messages` | `Partial<{ copy, marked }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Reach the copy button, then the code. |
| Left, Right | Move long lines when the code has the focus. |

## When to use it

- Setup steps, a snippet or an answer from an API.

## When not to use it

- A change with old and new lines. Use diff-view.
- One short word inside a sentence. Use the code element.

## Good to know

- It has no colours for syntax. Mark the one to three lines that the reader must change.
- Never put real keys in the code. Show a placeholder.
- It works in server components.

## Check after installing

- Press Copy and paste. Marked lines and empty lines are the same as in the source.
- At 320px, long lines move inside the block and the page does not.

---

[**Try it live**](https://uihop.com/components/code-block) · [All components](../../README.md#components) · Group: Data display · Version 0.1.0 · [Source](.)
