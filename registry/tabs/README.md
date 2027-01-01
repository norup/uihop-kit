<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Tabs

Tabs with an indicator that slides to the selected one. The row scrolls sideways on narrow screens.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/tabs-dark.webp">
  <img alt="Tabs, a React component: Tabs with an indicator that slides to the selected one. The row scrolls sideways on narrow screens." src="../../.github/assets/components/tabs-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/tabs.json
```

Adds `components/uihop/tabs.tsx` to your app. Installs `@base-ui/react@1.10.0`.

## Example

```tsx
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/uihop/tabs"

export function BoatTabs() {
  return (
    <Tabs defaultValue="work">
      <TabsList aria-label="Kestrel">
        <TabsTab value="work">Work</TabsTab>
        <TabsTab value="invoices">Invoices</TabsTab>
      </TabsList>
      <TabsPanel value="work">Three open jobs</TabsPanel>
      <TabsPanel value="invoices">Two invoices</TabsPanel>
    </Tabs>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `Tabs: defaultValue` | `string` |  | The tab that is selected first. |
| `Tabs: value, onValueChange` | `string, (value) => void` |  | Control the selection yourself, for example from the address. |
| `TabsList: aria-label` | `string` |  | Names the row of tabs. |
| `TabsList: activateOnFocus` | `boolean` | `true` | Arrow keys select at once. Set false when a panel is slow to load. |
| `TabsTab: value` | `string` |  | Required. Matches one panel. |
| `TabsTab: disabled` | `boolean` | `false` | Turns the tab off. |
| `TabsPanel: value` | `string` |  | Required. Matches one tab. |
| `TabsPanel: keepMounted` | `boolean` | `false` | Keeps a hidden panel in the page, so that typed text stays. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Arrow left, Arrow right | Selects the previous or next tab. |
| Home, End | Selects the first or last tab. |
| Tab | Moves from the tabs into the panel. |

## When to use it

- A few views of the same object, one at a time.

## When not to use it

- Steps that must be done in order.
- Content people need to compare side by side.
- Going to other pages. Use links.

## Good to know

- Hidden panels are removed from the page unless keepMounted is set.
- Inside a grid or flex parent, that parent's child needs min-w-0, or the row widens the page and does not scroll.

## Check after installing

- Move with the arrow keys and confirm that the panel changes.
- Narrow the page until the row scrolls and confirm that the edge fades and the selected tab stays in view.

---

[**Try it live**](https://uihop.com/components/tabs) · [All components](../../README.md#components) · Group: Navigation · Version 0.1.0 · [Source](.)
