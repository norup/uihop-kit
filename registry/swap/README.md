<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Swap

One text or icon takes the place of another, such as Copy and Copied. Nothing around it moves.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/swap-dark.webp">
  <img alt="Swap, a React component: One text or icon takes the place of another, such as Copy and Copied. Nothing around it moves." src="../../.github/assets/components/swap-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/swap.json
```

Adds `components/uihop/swap.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { Swap } from "@/components/uihop/swap"

export function CopyLabel({ copied }: { copied: boolean }) {
  return <Swap show={copied ? "done" : "copy"} options={{ copy: "Copy", done: "Copied" }} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `options` | `Record<Name, ReactNode>` |  | Everything that can stand here, by name, in the order of the process. |
| `show` | `Name` |  | The name of the one to show. |
| `className` | `string` |  | Added to the outer element. |

## When to use it

- A button or a label has two or three short states.

## When not to use it

- Large content or pages. Use step-slide.
- Texts of very different length, because the room is always as large as the largest.

## Good to know

- It does not announce the change. Put important changes in a status region as well.
- It works in server components.

## Check after installing

- Change it and confirm that the button around it keeps its width.
- With a screen reader, only the visible text is read.
- Turn on reduced motion in the system. Everything is in place at once.

---

[**Try it live**](https://uihop.com/components/swap) · [All components](../../README.md#components) · Group: Motion · Version 0.1.0 · [Source](.)
