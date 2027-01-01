<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Spinner

For a short wait. Shows nothing at first, so a fast answer does not flicker.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/spinner-dark.webp">
  <img alt="Spinner, a React component: For a short wait. Shows nothing at first, so a fast answer does not flicker." src="../../.github/assets/components/spinner-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/spinner.json
```

Adds `components/uihop/spinner.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
"use client"
import { Spinner } from "@/components/uihop/spinner"

export function Tide({ height }: { height?: string }) {
  return <p>High tide: {height ?? <Spinner label="Checking the tide" />}</p>
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | Read by screen readers when the wait is long enough to notice. Say what is happening. |
| `delay` | `number` |  | Nothing is shown before this many milliseconds. The default is 400. |
| `className` | `string` |  | Added to the outer element. |

## When to use it

- One value or a small part that usually comes within a few seconds.

## When not to use it

- A button that works. Use pending on Button.
- A list or a page. Use skeleton.
- A long job. Say what is done and what is left.

## Good to know

- Show it only while something is loading. It starts to count when it appears.
- Replace it with a message when loading fails.

## Check after installing

- Answer in 200 milliseconds. No spinner is seen and nothing moves.
- Turn on reduced motion. The spinner does not turn.

---

[**Try it live**](https://uihop.com/components/spinner) · [All components](../../README.md#components) · Group: Feedback · Version 0.1.0 · [Source](.)
