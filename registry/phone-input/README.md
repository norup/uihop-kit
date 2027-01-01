<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Phone input

A phone number with its country. Paste it in any style, and it finds the country and the spaces.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/phone-input-dark.webp">
  <img alt="Phone input, a React component: A phone number with its country. Paste it in any style, and it finds the country and the spaces." src="../../.github/assets/components/phone-input-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/phone-input.json
```

Adds `components/uihop/phone-input.tsx` to your app. Brings along [Input](../input), [Select](../select). Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { PhoneInput } from "@/components/uihop/phone-input"

const countries = [
  { code: "NO", name: "Norway", dial: "47", example: "406 12 345" },
  { code: "GB", name: "United Kingdom", dial: "44", example: "7400 123456", trunk: "0" },
]

export function OwnerPhone() {
  return <PhoneInput label="Phone" name="phone" countries={countries} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Visible name of the field. |
| `countries` | `readonly PhoneCountry[]` |  | The countries you accept, at least one. Each has code, name, dial and example. trunk is the digit used only inside the country, such as "0". |
| `defaultCountry` | `string` |  | The code of the first chosen country. The first in the list if you leave it out. |
| `defaultValue` | `string` |  | A number in international form, such as "+4740612345". |
| `onValueChange` | `(value: string \| null) => void` |  | Called with the international form, or null when it is empty or not usable yet. |
| `name` | `string` |  | Sends the international form with a form. |
| `hint, error` | `ReactNode` |  | Help below the field. An error takes its place. |
| `disabled` | `boolean` |  | Locks both controls and leaves them out of the form. |
| `messages` | `Partial<Messages>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Goes to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Moves between the country and the number. |
| Arrow keys | In the country, open the list and move through it. |

## When to use it

- A number that you will call or send a message to.

## When not to use it

- A form that does not need a phone number. Do not ask.

## Good to know

- It has its own label. Do not put it in a Field.
- It does not prove that a number exists or belongs to the person. Only a call or a message with a code can do that.
- The component ships no country data. Check the dial code, trunk digit and example of every country that you add.
- An unusual length is shown as a note, and the number is still sent.
- Check the number on the server again.

## Check after installing

- Paste +44 (0)7400 123456 with GB in the list. The country changes and the value is +447400123456.
- Paste a number from a country that is not in the list. The text stays and a message explains it.

---

[**Try it live**](https://uihop.com/components/phone-input) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
