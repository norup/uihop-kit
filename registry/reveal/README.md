<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Reveal

Its content rises into place the first time it is scrolled into view. Always visible without JavaScript and in print.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/reveal-dark.webp">
  <img alt="Reveal, a React component: Its content rises into place the first time it is scrolled into view. Always visible without JavaScript and in print." src="../../.github/assets/components/reveal-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/reveal.json
```

Adds `components/uihop/reveal.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { Reveal } from "@/components/uihop/reveal"

export function Example() {
  return <Reveal><h2>How the yard works in winter</h2></Reveal>
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `delay` | `number` | `0` | Milliseconds to wait, for things that arrive one after another. |
| `...props` | `ComponentProps<"div">` |  | Go to the div. |

## When to use it

- A long page that tells a story, such as a landing page.

## When not to use it

- Work screens, tables and forms. People come for the content, not for its arrival.

## Good to know

- Use it for two or three things on a page, not for everything.
- What is visible when the page opens does not move.

## Check after installing

- Scroll down and up again. It moves only the first time.
- Turn off JavaScript. Everything is visible.
- Turn on reduced motion in the system. Everything is in place at once.

---

[**Try it live**](https://uihop.com/components/reveal) · [All components](../../README.md#components) · Group: Motion · Version 0.1.0 · [Source](.)
