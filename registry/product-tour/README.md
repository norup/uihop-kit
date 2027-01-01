<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Product tour

A short tour that points at the real page, one sentence at a time. People can go on working or leave at any moment.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/product-tour-dark.webp">
  <img alt="Product tour, a React component: A short tour that points at the real page, one sentence at a time. People can go on working or leave at any moment." src="../../.github/assets/components/product-tour-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/product-tour.json
```

Adds `components/uihop/product-tour.tsx` to your app. Brings along [Button](../button). Installs `@base-ui/react@1.10.0`.

## Example

```tsx
"use client"
import { useState } from "react"
import { Button } from "@/components/uihop/button"
import { ProductTour } from "@/components/uihop/product-tour"

const steps = [
  { target: "#new-booking", text: "Start a booking here." },
  { target: "#berths", text: "Free berths are at the top of this list." },
]

export function Help() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>Show me around</Button>
      <ProductTour steps={steps} open={open} onOpenChange={setOpen} />
    </>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `steps` | `{ target: string; text: string }[]` |  | A CSS selector and one sentence for each step. Keep it to five or fewer. |
| `open` | `boolean` |  | Shows the tour from its first step. |
| `onOpenChange` | `(open: boolean, finished: boolean) => void` |  | Called when the tour ends. finished is true after the last step, and false when the person left earlier. |
| `messages` | `object` |  | Replace any built-in text, for example to translate it. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Enter or Space | Next step, or Done on the last one. |
| Tab | Reach Back and Leave tour, and then the page. |
| Escape | Leave the tour. The focus returns to where it was. |

## When to use it

- A few places on a new page that people do not find by themselves.

## When not to use it

- Explaining every button. Make the page clearer first.
- Something people must read or accept. Use a dialog.

## Good to know

- Let people start the tour themselves, or show it once. Save in onOpenChange that it was seen, also when it was left early.
- A step whose element is missing or hidden is left out, and the count follows. If no element is found, onOpenChange(false, false) is called at once.
- The page is not covered or locked, so people can use the part that the tour points at.
- Use ids for the targets. Class names change.

## Check after installing

- Start the tour, press Next to the end and press Done. The focus is back on the button that opened it.
- Press Escape in the middle. The tour closes and the outline is gone.
- Remove one target from the page. The tour skips it and the count is right.
- On a phone, scroll and press a button on the page while the tour is open. Both work.

---

[**Try it live**](https://uihop.com/components/product-tour) · [All components](../../README.md#components) · Group: Overlays · Version 0.1.0 · [Source](.)
