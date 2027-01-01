<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Select

One choice from a list, with descriptions and full keyboard support.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/select-dark.webp">
  <img alt="Select, a React component: One choice from a list, with descriptions and full keyboard support." src="../../.github/assets/components/select-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/select.json
```

Adds `components/uihop/select.tsx` to your app. Installs `@base-ui/react@1.10.0`, `lucide-react@1.96.0`.

## Example

```tsx
import { Field } from "@/components/uihop/field"
import { Select } from "@/components/uihop/select"

const halls = [
  { value: "a", label: "Hall A", description: "Heated, up to 9 m" },
  { value: "b", label: "Hall B", description: "Unheated, up to 14 m" },
]

export function HallField() {
  return (
    <Field label="Winter storage">
      <Select name="hall" options={halls} placeholder="Choose a hall" />
    </Field>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `options` | `{ value: string; label: string; description?: string; disabled?: boolean }[]` |  | Required. The description is shown in the list only. |
| `name` | `string` |  | Sends the value with a form. |
| `value` | `string \| null` |  | The chosen value when you control it. null means nothing is chosen. |
| `defaultValue` | `string` |  | The first value when you do not control it. |
| `onValueChange` | `(value: string) => void` |  | Called when the person chooses. |
| `placeholder` | `string` | `"Choose"` | Shown while nothing is chosen. |
| `required` | `boolean` | `false` | The browser stops the form while nothing is chosen. |
| `disabled` | `boolean` | `false` | Turns the control off. |
| `...props` | `ComponentProps<"button">` |  | Other native props go to the button that opens the list. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Enter, Space, Arrow down, Arrow up | Opens the list. |
| Arrow down, Arrow up | Moves through the options. |
| Home, End | Goes to the first or last option. |
| Letters | Goes to the option that starts with them. |
| Enter, Space | Chooses the option. |
| Escape | Closes the list without a change. |

## When to use it

- One choice from about 4 to 20 known options.

## When not to use it

- Two to five options that need an explanation. Use RadioCards.
- Two to five short options that explain themselves. Use RadioGroup.
- Long lists that need a search.
- Actions such as Rename or Delete. Use a menu.

## Good to know

- Use onValueChange, not onChange.
- Put it in a Field, or give it an aria-label.
- There is no empty option. If nothing is a valid answer, add an option such as { value: "none", label: "No hall" }.
- The list is rendered in a portal at the end of the page, so it does not show above a native <dialog> opened with showModal().

## Check after installing

- Open it with the keyboard, type the first letters of an option and press Enter.
- Submit a form and confirm that the value is sent under its name.
- Reset the form and confirm that the first value returns.

---

[**Try it live**](https://uihop.com/components/select) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
