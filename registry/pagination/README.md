<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Pagination

Goes to any page of a long list, or shows more of it below. Slow and failed pages are handled.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/pagination-dark.webp">
  <img alt="Pagination, a React component: Goes to any page of a long list, or shows more of it below. Slow and failed pages are handled." src="../../.github/assets/components/pagination-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/pagination.json
```

Adds `components/uihop/pagination.tsx` to your app. Brings along [Button](../button). Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"

import { usePathname, useRouter } from "next/navigation"

import { Pagination } from "@/components/uihop/pagination"

export function InvoicePages({ page, pages }: { page: number; pages: number }) {
  const router = useRouter()
  const path = usePathname()
  const href = (to: number) => `${path}?page=${to}`
  return <Pagination page={page} pages={pages} href={href} onPageChange={(to) => router.push(href(to))} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `Pagination: page, pages` | `number, number` |  | Required. The current page, starting with 1, and how many there are. With one page nothing is shown. |
| `Pagination: onPageChange` | `(page: number) => unknown` |  | Return a promise. The pressed page goes down at once and comes back when the promise fails. |
| `Pagination: href` | `(page: number) => string` |  | Makes every page a real link that opens in a new tab. |
| `ShowMore: shown, total, step` | `number, number, number` |  | Required. How many are on the page, how many there are, and how many come next. |
| `ShowMore: onMore` | `() => unknown` |  | Required. Adds the next ones. Return a promise that rejects when it fails. |
| `messages` | `object` |  | Replace any text, for example to translate it. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Moves through the pages. |
| Enter | Goes to the page, or shows more. |

## When to use it

- Pagination: people look for one row, come back to it or share the address.
- ShowMore: people read from the top and stop when they have seen enough.

## When not to use it

- A short list. Show all of it.
- A list that people filter to find something. Offer a search first.

## Good to know

- Pass href, onPageChange or both. With both, a normal click calls onPageChange and Ctrl or Cmd opens a new tab.
- router.push returns nothing, so Pagination cannot see a slow or failed page there. Use loading.tsx and error.tsx.
- When a page is taller than the screen, scroll to the top of the list in onPageChange.
- ShowMore: add the new rows before the promise ends.

## Check after installing

- Go to page 5 and confirm that the keys did not move under the pointer.
- Make onPageChange reject and confirm that the old page is current again.
- Show the last rows with the keyboard and confirm that focus is on the text that says so.

---

[**Try it live**](https://uihop.com/components/pagination) · [All components](../../README.md#components) · Group: Navigation · Version 0.1.0 · [Source](.)
