<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Tooltip

A short extra note for a control, shown on hover and on keyboard focus.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/tooltip-dark.webp">
  <img alt="Tooltip, a React component: A short extra note for a control, shown on hover and on keyboard focus." src="../../.github/assets/components/tooltip-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/tooltip.json
```

Adds `components/uihop/tooltip.tsx` to your app. Installs `@base-ui/react@1.10.0`.

## Example

```tsx
import { Printer } from "lucide-react"

import { Button } from "@/components/uihop/button"
import { Tooltip } from "@/components/uihop/tooltip"

export function PrintButton() {
  return (
    <Tooltip content="One A5 page for the shed">
      <Button variant="ghost" size="sm" aria-label="Print work card">
        <Printer className="size-4" />
      </Button>
    </Tooltip>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `content` | `ReactNode` |  | Required. Extra information in a few words. |
| `children` | `ReactElement` |  | Required. One element that can take focus and accepts a ref. |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | `"top"` | Preferred side. It flips when there is no room. |
| `align` | `"start" \| "center" \| "end"` | `"center"` | Alignment along that side. |
| `delay` | `number` | `400` | Wait before opening on hover, in milliseconds. |
| `disabled` | `boolean` | `false` | Turns the note off. |
| `TooltipProvider` | `component` |  | Optional, around a toolbar. After one note was open, the next opens without a wait. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Opens the note when its control gets focus. |
| Escape | Closes the note. |

## When to use it

- A little more detail about a control that already has a name.
- Explaining a short term next to a value.

## When not to use it

- Anything a person must know. Touch screens do not show it.
- Buttons or links inside the note.
- A control with the disabled attribute, because it cannot take focus.

## Good to know

- The note is linked with aria-describedby. It does not replace the aria-label of an icon button.
- Do not repeat the visible label in the note.
- The example also uses the button item and a lucide-react icon.

## Check after installing

- Tab to the control and confirm that the note opens at once.
- Press Escape and confirm that it closes.
- Read the page without the note and confirm that nothing important is missing.

---

[**Try it live**](https://uihop.com/components/tooltip) · [All components](../../README.md#components) · Group: Overlays · Version 0.1.0 · [Source](.)
