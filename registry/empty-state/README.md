<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Empty state

A list before its first item, with the first step in the place of that item. Also a search that found nothing, with the conditions to release.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/empty-state-dark.webp">
  <img alt="Empty state, a React component: A list before its first item, with the first step in the place of that item. Also a search that found nothing, with the conditions to release." src="../../.github/assets/components/empty-state-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/empty-state.json
```

Adds `components/uihop/empty-state.tsx` to your app. Brings along [Button](../button). Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { EmptyState, NoResults, type NoResultsCondition } from "@/components/uihop/empty-state"

export function BoatsEmpty({ conditions, onRemove, onClear }: { conditions: NoResultsCondition[]; onRemove: (id: string) => void; onClear: () => void }) {
  if (conditions.length > 0) return <NoResults conditions={conditions} onRemove={onRemove} onClear={onClear} />
  return (
    <EmptyState
      title="No boats in the yard yet"
      description="Add one to plan its place and its jobs."
      action={{ label: "Add the first boat", href: "/boats/new" }}
      secondAction={{ label: "Import a list", href: "/boats/import" }}
    />
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `EmptyState title` | `ReactNode` |  | What is not here yet. |
| `EmptyState description` | `ReactNode` |  | What will be here, or who can add it. |
| `EmptyState action` | `{ label, href?, onClick? }` |  | The first step. Without it both places stay empty, for people who cannot add anything. |
| `EmptyState secondAction` | `{ label, href?, onClick? }` |  | Another way to begin, such as an import. |
| `NoResults conditions` | `{ id, label, found? }[]` |  | The search text and every filter. found is the number of results when only this condition is removed. |
| `NoResults onRemove` | `(id: string) => void` |  | Removes one condition from your search. |
| `NoResults onClear` | `() => void` |  | Removes all of them. |
| `NoResults children` | `ReactNode` |  | Another way out, such as a button that adds what was searched for. |
| `NoResults messages` | `Partial<{ title, hint, without, remove, clear }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element of both. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Moves through the actions, or through the conditions. |
| Enter or Space | Starts the action, or releases the condition. If there is still nothing, focus moves to the next condition. |

## When to use it

- A list or a page has no items yet.
- A search or filter found nothing.

## When not to use it

- Loading failed. Use load-error.
- The person may not see the items. Use permission-notice.

## Good to know

- Show it only after loading has finished. An empty list during loading is not an empty state.
- Count found with the same rules as the search. Leave it out when counting is slow. Never guess it.
- When a released condition brings results back, NoResults leaves the page. Move focus to the search field or to the list heading.
- The action is a plain link when it has href. For client navigation, use onClick with your router.

## Check after installing

- Search for something that does not exist with two filters on. Release one filter and confirm that the list changes and focus is not lost.
- Open the empty list as a person who cannot add items and confirm that there is no button.

---

[**Try it live**](https://uihop.com/components/empty-state) · [All components](../../README.md#components) · Group: Feedback · Version 0.1.0 · [Source](.)
