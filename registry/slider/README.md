<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Slider

Drag for about the right value, or type the exact one in the field beside it.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/slider-dark.webp">
  <img alt="Slider, a React component: Drag for about the right value, or type the exact one in the field beside it." src="../../.github/assets/components/slider-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/slider.json
```

Adds `components/uihop/slider.tsx` to your app. Brings along [Input](../input). Installs `@base-ui/react@1.10.0`.

## Example

```tsx
import { Slider } from "@/components/uihop/slider"

export function PaintLeft() {
  return <Slider label="Paint left in the tank" name="paint" defaultValue={40} step={5} unit="%" />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | Visible name. It names the slider and the field. |
| `value` | `number` |  | The number when you control it. |
| `defaultValue` | `number` |  | The first number when you do not control it. The minimum if you leave it out. |
| `onValueChange` | `(value: number) => void` |  | Called for every change, also while dragging. Always inside the limits. |
| `min, max` | `number` | `0, 100` | The limits. |
| `step` | `number` | `1` | How far one move of the slider goes. The field also takes numbers in between. |
| `unit` | `string` |  | Shown after the number. |
| `name` | `string` |  | Sends the number with a form, or an empty string while the typed text is not usable. |
| `hint` | `ReactNode` |  | Help below the slider. |
| `disabled` | `boolean` |  | Locks both controls. |
| `messages` | `Partial<Messages>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Goes to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Arrow keys | Move by one step. |
| Page Up, Page Down | Move by ten steps. |
| Home, End | Go to the minimum or maximum. |

## When to use it

- A value where the feeling of more or less matters: volume, opacity, how full something is.

## When not to use it

- A small count, such as seats. Use Number input.
- Money. Use Money input.

## Good to know

- It has its own label. Do not put it in a Field.
- If a change is slow or costs something, wait for a pause in onValueChange before you save.
- When step is a whole number, the field takes only whole numbers.
- On a right-to-left page, wrap your app in DirectionProvider from @base-ui/react/direction-provider.

## Check after installing

- Type 37 with a step of 5. The slider moves there and the form sends 37.
- Type 400 with a maximum of 100. The text stays with a message and the slider does not move.

---

[**Try it live**](https://uihop.com/components/slider) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
