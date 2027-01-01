<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# No results

A search that found nothing. Offers the likely spelling first, then shows which filter to release.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/no-results-dark.webp">
  <img alt="No results, a React component: A search that found nothing. Offers the likely spelling first, then shows which filter to release." src="../../.github/assets/components/no-results-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/no-results.json
```

Adds `components/uihop/no-results.tsx`, `lib/close-words.ts` to your app. Brings along [Empty state](../empty-state). Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
"use client"
import { SearchNoResults } from "@/components/uihop/no-results"

export function BoatsNotFound({ search, hall, names, setSearch, setHall }: { search: string; hall: string; names: string[]; setSearch: (text: string) => void; setHall: (hall: string) => void }) {
  const conditions = [{ id: "text", label: `“${search}”` }, ...(hall ? [{ id: "hall", label: hall }] : [])]
  return (
    <SearchNoResults
      search={search}
      names={names}
      onSearch={setSearch}
      conditions={conditions}
      onRemove={(id) => (id === "text" ? setSearch("") : setHall(""))}
      onClear={() => { setSearch(""); setHall("") }}
    />
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `search` | `string` |  | What the person typed. |
| `names` | `readonly string[]` |  | Names that exist and that the other filters still allow. Names one or two typing mistakes away are offered, three at most. |
| `onSearch` | `(name: string) => void` |  | Searches for the offered name. |
| `conditions` | `{ id, label, found? }[]` |  | The search text and every filter. found is the number of results when only this one is removed. |
| `onRemove` | `(id: string) => void` |  | Removes one condition from your search. |
| `onClear` | `() => void` |  | Removes all of them. |
| `children` | `ReactNode` |  | Another way out, such as a button that adds what was searched for. |
| `didYouMean` | `string` |  | The words before the offered names. |
| `messages` | `Partial<{ title, hint, without, remove, clear }>` |  | Replaces the other text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Goes through the offered names, then the conditions. |
| Enter or Space | Searches for the name, or releases the condition. |

## When to use it

- A search field over names: people, boats, products.

## When not to use it

- A list that never had anything in it. Use EmptyState from empty-state.
- Filters without a search text. NoResults from empty-state is enough.

## Good to know

- Move the focus to the search field in onSearch, and in onRemove when results come back. The pressed key is gone then.
- The spelling check runs in the browser over names. For more than a few thousand names, find close names on the server and pass only those.
- Pass only names that this person may see.
- closeWords in @/lib/close-words has no React and can be used alone.

## Check after installing

- Search for a name with one wrong letter. The right name is offered with that letter underlined.
- Add a filter that excludes every result and release it. The list comes back.
- Search for a word that is not close to any name. Nothing is offered.

---

[**Try it live**](https://uihop.com/components/no-results) · [All components](../../README.md#components) · Group: Feedback · Version 0.1.0 · [Source](.)
