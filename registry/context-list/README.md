<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Context list

What the agent can see with the next message. Each entry can be removed, and an entry it cannot read says so.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/context-list-dark.webp">
  <img alt="Context list, a React component: What the agent can see with the next message. Each entry can be removed, and an entry it cannot read says so." src="../../.github/assets/components/context-list-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/context-list.json
```

Adds `components/uihop/context-list.tsx` to your app. Brings along [Button](../button). Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { ContextList, type ContextItem } from "@/components/uihop/context-list"

export function BeforeSending({ items, remove }: { items: ContextItem[]; remove: (id: string) => void }) {
  return <ContextList items={items} onRemove={remove} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `{ id, label, detail?, problem?, always? }[]` |  | Everything that goes to the agent. problem says why an entry cannot be read. always marks rules that cannot be removed. |
| `onRemove` | `(id: string) => void` |  | Takes the entry away. |
| `children` | `ReactNode` |  | For example a button that adds a file. |
| `messages` | `Partial<{ title, empty, remove, removed, always, more }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Goes through the remove buttons. |
| Enter or Space | Removes the entry. Focus goes to the next one. |

## When to use it

- Next to a message field, when files or records go to an agent.

## When not to use it

- The sources of a finished answer. Use sources.

## Good to know

- The list must be complete. Something the agent gets but the list does not show breaks trust.
- Build the request on your server from the same list. A removed entry must really not be sent.
- An entry with a problem must not be sent. It stays in the list so the person knows.

## Check after installing

- Remove an entry and check the request. It is not in it.
- Remove all entries with the keyboard only. The focus is never lost.

---

[**Try it live**](https://uihop.com/components/context-list) · [All components](../../README.md#components) · Group: AI workspace · Version 0.1.0 · [Source](.)
