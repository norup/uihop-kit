<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Breadcrumbs

The way back up from this page. On a phone the nearest two levels stay and a button brings back the rest.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/breadcrumbs-dark.webp">
  <img alt="Breadcrumbs, a React component: The way back up from this page. On a phone the nearest two levels stay and a button brings back the rest." src="../../.github/assets/components/breadcrumbs-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/breadcrumbs.json
```

Adds `components/uihop/breadcrumbs.tsx` to your app. Installs `lucide-react@1.96.0`.

## Example

```tsx
import Link from "next/link"

import { Breadcrumbs } from "@/components/uihop/breadcrumbs"

export function Path() {
  return (
    <Breadcrumbs
      link={Link}
      items={[
        { label: "Boats", href: "/boats" },
        { label: "Kestrel", href: "/boats/kestrel" },
      ]}
    />
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `{ label: string; href: string }[]` |  | Required. The levels above this page, from the top down. Do not add the page itself. |
| `link` | `ElementType` | `"a"` | Your router link, such as Link from Next.js. |
| `label` | `string` | `"Breadcrumbs"` | Names the navigation for screen readers. |
| `showAllLabel` | `string` | `"Show the full path"` | Name of the button that shows the hidden levels. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Moves through the levels. |
| Enter | Goes to the level, or shows the hidden ones. |

## When to use it

- Pages two or more levels deep, or pages that people reach from a search or a link.

## When not to use it

- Steps of a task. Use Stepper.

## Good to know

- Put it right above the h1, which names the page itself.
- It shortens by the width of its own place, not of the screen.
- With three levels or fewer nothing is hidden. Long names break into lines and are never cut.

## Check after installing

- Narrow the page with four levels, press the … button and confirm that focus is on the first level.

---

[**Try it live**](https://uihop.com/components/breadcrumbs) · [All components](../../README.md#components) · Group: Navigation · Version 0.1.0 · [Source](.)
