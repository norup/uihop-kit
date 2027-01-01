<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Theme switch

Light, dark, or the same as the computer. No extra package, and the page never starts in the wrong theme.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/theme-switch-dark.webp">
  <img alt="Theme switch, a React component: Light, dark, or the same as the computer. No extra package, and the page never starts in the wrong theme." src="../../.github/assets/components/theme-switch-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/theme-switch.json
```

Adds `components/uihop/theme-switch.tsx`, `components/uihop/theme-script.tsx` to your app. Installs `lucide-react@1.96.0`.

## Example

```tsx
// app/layout.tsx
import type { ReactNode } from "react"
import { ThemeScript } from "@/components/uihop/theme-script"
import { ThemeSwitch } from "@/components/uihop/theme-switch"

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeScript />
        <ThemeSwitch />
        {children}
      </body>
    </html>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `ThemeScript nonce` | `string` |  | For a page with a content security policy. |
| `ThemeSwitch value` | `"light" \| "dark" \| "system"` |  | Only when you keep the choice yourself. Then the switch does not touch the page. |
| `ThemeSwitch onValueChange` | `(theme) => void` |  | Called after a choice. |
| `ThemeSwitch messages` | `Partial<{ label, light, dark, system }>` |  | Replaces any text, for example to translate it. |
| `ThemeSwitch className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Arrow keys | Choose the theme. |
| Tab | Goes to the chosen theme, then past the switch. |

## When to use it

- An app whose colours are defined for light and for the class dark on <html>.

## When not to use it

- An app with one theme.

## Good to know

- Both parts are needed. Without ThemeScript in the root layout, a choice is stored but the page does not change.
- ThemeScript must come before the content. Put suppressHydrationWarning on <html>, because the script changes its class before React starts.
- The choice is stored in this browser under the name theme. Nothing is sent.
- Do not add another theme package next to it.

## Check after installing

- Choose dark and reload with a slow connection. No light page is seen.
- Choose system and change the theme of the computer. The page follows.
- Open two tabs and change one. The other follows.

---

[**Try it live**](https://uihop.com/components/theme-switch) · [All components](../../README.md#components) · Group: Actions · Version 0.1.0 · [Source](.)
