<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Top bar

The top of a page: its title, where it belongs and one main action. Includes a link that skips to the content.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/top-bar-dark.webp">
  <img alt="Top bar, a React component: The top of a page: its title, where it belongs and one main action. Includes a link that skips to the content." src="../../.github/assets/components/top-bar-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/top-bar.json
```

Adds `components/uihop/top-bar.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { Button } from "@/components/uihop/button"
import { TopBar } from "@/components/uihop/top-bar"

export function BoatsPage() {
  return (
    <>
      <TopBar title="Boats" contentId="content" action={<Button>Add a boat</Button>} />
      <main id="content" tabIndex={-1}>Kestrel</main>
    </>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` |  | Required. The name of the page, shown as the h1. |
| `breadcrumbs` | `ReactNode` |  | Where the page belongs, such as our Breadcrumbs. |
| `action` | `ReactNode` |  | The one main action of the page. |
| `contentId` | `string` |  | The id of the element after the bar. Adds the skip link. |
| `skipLabel` | `string` | `"Skip to content"` | Text of the skip link. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | The first stop is the skip link, which is visible only then. |
| Enter | On the skip link, moves to the content. |

## When to use it

- At the top of every page of an app.

## When not to use it

- The navigation of the whole app. Use Sidebar.
- The top of a dialog or a card.

## Good to know

- It renders the h1. Do not add another one to the page.
- Set tabIndex={-1} on the element with contentId, so that focus can move there.
- Sidebar has the same skip link. Pass contentId to one of them, not both.
- Pass one action. Put the others in a Menu next to their content.

## Check after installing

- Press Tab once on the page, then Enter, and confirm that focus is in the content.
- Narrow the page and confirm that a long title breaks and the action stays complete.

---

[**Try it live**](https://uihop.com/components/top-bar) · [All components](../../README.md#components) · Group: Navigation · Version 0.1.0 · [Source](.)
