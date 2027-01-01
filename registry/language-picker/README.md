<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Language picker

A list of languages, each with its own name, so everyone finds theirs even when they cannot read the page.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/language-picker-dark.webp">
  <img alt="Language picker, a React component: A list of languages, each with its own name, so everyone finds theirs even when they cannot read the page." src="../../.github/assets/components/language-picker-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/language-picker.json
```

Adds `components/uihop/language-picker.tsx` to your app. Installs `@base-ui/react@1.10.0`, `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { usePathname, useRouter } from "next/navigation"
import { LanguagePicker } from "@/components/uihop/language-picker"

const languages = [
  { code: "en", name: "English" },
  { code: "de", name: "Deutsch", here: "German" },
  { code: "ar", name: "العربية", here: "Arabic" },
]

export function PageLanguage({ locale }: { locale: string }) {
  const router = useRouter()
  const path = usePathname()
  return <LanguagePicker languages={languages} value={locale} onValueChange={(code) => router.push(path.replace(/^\/[^/]+/, `/${code}`))} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `languages` | `{ code, name, here? }[]` |  | name is in the language itself. here is the name in the language of the page. |
| `value` | `string` |  | The code of the current language. |
| `onValueChange` | `(code: string) => void` |  | Called when another language is chosen. |
| `label` | `string` |  | Read by screen readers. Translate it with the page. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Enter, Space or Arrow down | Opens the list. |
| Letters | Go to a language by its own name. |
| Escape | Closes the list without a change. |

## When to use it

- A product in more than one language.

## When not to use it

- The language of one text, such as a translation target with many choices. Use combobox.

## Good to know

- Do not use flags. A flag is a country, not a language.
- Write name yourself. Names made by the server and by the browser can differ and break hydration.
- Keep the person on the same page after the change, and keep what they typed.
- Set lang and dir on <html> for the new language.

## Check after installing

- Choose Arabic. The page changes and the focus stays on the picker.
- Open the list with the keyboard and type the first letters of a language in that language.

---

[**Try it live**](https://uihop.com/components/language-picker) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
