<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Segmented control

Switches between two to four views of the same thing. The chosen key stays down.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/segmented-control-dark.webp">
  <img alt="Segmented control, a React component: Switches between two to four views of the same thing. The chosen key stays down." src="../../.github/assets/components/segmented-control-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/segmented-control.json
```

Adds `components/uihop/segmented-control.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
"use client"

import { useState } from "react"

import { SegmentedControl } from "@/components/uihop/segmented-control"

export function BerthView() {
  const [view, setView] = useState<"plan" | "list">("plan")
  return (
    <>
      <SegmentedControl label="View" value={view} onValueChange={setView} options={[{ value: "plan", label: "Plan" }, { value: "list", label: "List" }]} />
      <p>{view === "plan" ? "The berths as a plan" : "The berths as a list"}</p>
    </>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | Required. What it changes, such as "View" or "Period". Read by screen readers. |
| `options` | `{ value: string; label: string; icon?: ReactNode }[]` |  | Required. Two to four, with one or two words each. |
| `value` | `string` |  | The current view when you control it. |
| `defaultValue` | `string` | `the first option` | The first view when you do not control it. |
| `onValueChange` | `(value) => void` |  | Called when the person chooses. The type of value comes from your options. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Moves to the chosen key. |
| Arrow keys | Moves to the next or previous key and chooses it. |

## When to use it

- The same data shown in another way, at once: plan or list, day, week or month.

## When not to use it

- Different content behind each name, such as Work and Invoices. Use Tabs.
- An answer in a form that is saved later. Use RadioGroup.
- More than four choices. Use Select.
- On and off. Use Switch.

## Good to know

- Ask what changes. The way of looking: SegmentedControl. What you look at: Tabs. The data you save: RadioGroup.
- It has no panels. Show the right view yourself from value.
- It never sends a value with a form.
- Always start with a view. Keep it in the address when people share or reload the page.

## Check after installing

- Tab to it and change the view with the arrow keys.
- Set the text size to 200% and confirm that no word is cut.

---

[**Try it live**](https://uihop.com/components/segmented-control) · [All components](../../README.md#components) · Group: Navigation · Version 0.1.0 · [Source](.)
