<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Shortcut key

Shows a keyboard shortcut as it is printed on this computer: ⌘ on a Mac, Ctrl elsewhere.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/shortcut-key-dark.webp">
  <img alt="Shortcut key, a React component: Shows a keyboard shortcut as it is printed on this computer: ⌘ on a Mac, Ctrl elsewhere." src="../../.github/assets/components/shortcut-key-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/shortcut-key.json
```

Adds `components/uihop/shortcut-key.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { ShortcutKey } from "@/components/uihop/shortcut-key"

export function SearchHint() {
  return <p>Search <ShortcutKey keys="mod+k" /></p>
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `keys` | `string` |  | Keys with a plus between them: "mod+k", "mod+shift+p", "esc". mod is Command on a Mac and Ctrl elsewhere. |
| `className` | `string` |  | Added to the outer element. |

## When to use it

- Next to an action that has a shortcut, in a menu, a tooltip or a list of shortcuts.

## When not to use it

- Text that is not a key. Use badge.

## Good to know

- It only shows the keys. Listen for them yourself, with metaKey on a Mac and ctrlKey elsewhere.
- The server cannot know the computer, so the keys are invisible until the page is ready. There is no mismatch between server and browser.
- Words: mod, ctrl, alt, shift, enter, backspace, esc, tab, space, up, down, left, right. Everything else is shown in capitals. The plus key itself cannot be written.
- On phones there is no keyboard. Hide it with pointer-coarse:hidden.

## Check after installing

- Open the page on a Mac and on Windows. Each shows its own keys, in its own order.
- Reload with the console open. There is no hydration warning.

---

[**Try it live**](https://uihop.com/components/shortcut-key) · [All components](../../README.md#components) · Group: Data display · Version 0.1.0 · [Source](.)
