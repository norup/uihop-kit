<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Rolling number

A number that rolls to its new value like a counter. Works with currencies, units and other digits.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/rolling-number-dark.webp">
  <img alt="Rolling number, a React component: A number that rolls to its new value like a counter. Works with currencies, units and other digits." src="../../.github/assets/components/rolling-number-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/rolling-number.json
```

Adds `components/uihop/rolling-number.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { RollingNumber } from "@/components/uihop/rolling-number"

export function Example() {
  return <p className="text-4xl font-semibold"><RollingNumber value={18400} format={{ style: "currency", currency: "EUR" }} /></p>
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number` |  | The number to show. |
| `format` | `Intl.NumberFormatOptions` |  | How to write the numbers, such as { style: "currency", currency: "EUR" }. |
| `locale` | `string` | `"en"` | For the digits and signs. |
| `className` | `string` |  | Added to the outer element. |

## When to use it

- A number changes because of something the person just did, such as a price after a choice.

## When not to use it

- A number that changes many times a second.
- A table full of numbers. Use plain text.

## Good to know

- It does not announce itself. If the change is important, put the text in your own status region as well.
- There is no motion at the first render, only when value changes.

## Check after installing

- Change 99 to 100 and confirm that a digit is added on the left.
- Select and copy the text around it. The number is copied once, as text.
- Turn on reduced motion in the system. Everything is in place at once.

---

[**Try it live**](https://uihop.com/components/rolling-number) · [All components](../../README.md#components) · Group: Motion · Version 0.1.0 · [Source](.)
