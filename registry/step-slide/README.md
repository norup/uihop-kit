<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Step slide

Steps that come from the side they belong to, so people feel if they go on or back.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/step-slide-dark.webp">
  <img alt="Step slide, a React component: Steps that come from the side they belong to, so people feel if they go on or back." src="../../.github/assets/components/step-slide-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/step-slide.json
```

Adds `components/uihop/step-slide.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
"use client"
import { useState } from "react"
import { StepSlide } from "@/components/uihop/step-slide"

export function Steps() {
  const [step, setStep] = useState(0)
  return (
    <>
      <StepSlide step={step}>{["Boat", "Berth", "Dates"][step]}</StepSlide>
      <button type="button" onClick={() => setStep(Math.min(step + 1, 2))}>Next</button>
    </>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `step` | `number` |  | The number of the step. A higher number comes from the end side. |
| `children` | `ReactNode` |  | The content of this step. |
| `className` | `string` |  | Added to the outer element. |

## When to use it

- A short process where one step takes the place of another.

## When not to use it

- Tabs. People switch them often, so they must change at once.

## Good to know

- Each step is mounted again. Keep typed values in the parent, not in the step.
- After a change, move the focus to the heading of the new step.
- It cuts off what leaves it at the sides. Give fields with a focus ring a little room inside.

## Check after installing

- Go on and back. The content comes from opposite sides.
- Type something, go on and come back. The text is still there.
- Turn on reduced motion in the system. Everything is in place at once.

---

[**Try it live**](https://uihop.com/components/step-slide) · [All components](../../README.md#components) · Group: Motion · Version 0.1.0 · [Source](.)
