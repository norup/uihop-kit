<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Money input

An amount with its currency always in view. Reads both decimal styles, and asks when an amount is unclear.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/money-input-dark.webp">
  <img alt="Money input, a React component: An amount with its currency always in view. Reads both decimal styles, and asks when an amount is unclear." src="../../.github/assets/components/money-input-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/money-input.json
```

Adds `components/uihop/money-input.tsx` to your app. Brings along [Button](../button). Installs `@base-ui/react@1.10.0`.

## Example

```tsx
"use client"

import { useState } from "react"
import { Field } from "@/components/uihop/field"
import { MoneyInput } from "@/components/uihop/money-input"

export function DepositField() {
  const [amount, setAmount] = useState<number | null>(310)
  return (
    <Field label="Deposit in euros">
      <MoneyInput name="deposit" currency="EUR" locale="en-IE" value={amount} onValueChange={setAmount} />
    </Field>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `currency` | `string` |  | Required. ISO 4217 code, such as EUR. |
| `locale` | `string` | `"en"` | How the amount is written. Pass the customer's locale. |
| `value` | `number \| null` |  | The amount in major units, such as 68.5 for €68.50. null means empty, or not usable yet. |
| `defaultValue` | `number \| null` |  | The first amount when you do not control it. |
| `onValueChange` | `(value: number \| null) => void` |  | Called with an amount inside the limits, or null when it is empty, unclear, out of range or unreadable. |
| `min` | `number` |  | The lowest allowed amount. It also helps to settle unclear amounts. |
| `max` | `number` |  | The highest allowed amount. |
| `name` | `string` |  | Sends the canonical number with a form, using a dot as the decimal. |
| `className` | `string` |  | Goes to the outer element. |
| `messages` | `Partial<Messages>` |  | Replaces any text, for example to translate it. |
| `...props` | `ComponentProps<"input">` |  | Native input props except value, type, size, min and max. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Digits, comma, dot | Types the amount. One or two digits after a comma or dot are decimals. |
| Tab | Moves to the two choices when an amount is unclear. |

## When to use it

- A price, a deposit, a refund, any amount that has a currency.

## When not to use it

- A count or a length. Use NumberInput.
- A currency the person must choose. Pair this with Select.

## Good to know

- Put it in a Field, or give it an aria-label.
- The value is in major units, not cents. Convert to the smallest unit on the server.
- Always check the amount on the server. The browser is not a security boundary.
- Pass locale. The default is en, so the server and the browser write the same amount.
- Use onValueChange, not onChange.
- parseMoney returns every possible reading: none when unreadable, two when unclear.
- It explains its own limits. Do not repeat them in the Field.
- null can mean empty or not usable yet. Do not save while it is null.
- Set min when you know it. It settles many unclear amounts without a question.

## Check after installing

- Paste 1.240,50 and confirm that the value is 1240.5.
- Paste 345.678 in an English locale, and confirm that it asks which amount is meant.
- Type an amount below the minimum, and confirm that it stays with a message and the value is null.
- Submit a form and confirm that the canonical number is sent under its name.

---

[**Try it live**](https://uihop.com/components/money-input) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
