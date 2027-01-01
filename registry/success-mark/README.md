<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Success mark

A check that draws itself once, for the end of something that mattered.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/success-mark-dark.webp">
  <img alt="Success mark, a React component: A check that draws itself once, for the end of something that mattered." src="../../.github/assets/components/success-mark-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/success-mark.json
```

Adds `components/uihop/success-mark.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { SuccessMark } from "@/components/uihop/success-mark"

export function Example() {
  return <div className="text-center"><SuccessMark className="mx-auto size-16" /><h2>Your berth is booked</h2></div>
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | For screen readers, when no text next to it says the same. |
| `className` | `string` |  | Sets the size, such as size-16. |

## When to use it

- The end of a rare, important job: paid, booked, signed.

## When not to use it

- Every save. Use save-status or a toast.

## Good to know

- It draws when it is mounted. Show it only after the server has confirmed.
- Put the result in words next to it.

## Check after installing

- Finish the job and confirm that it draws once and then stays still.
- Turn on reduced motion in the system. Everything is in place at once.

---

[**Try it live**](https://uihop.com/components/success-mark) · [All components](../../README.md#components) · Group: Motion · Version 0.1.0 · [Source](.)
