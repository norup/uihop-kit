<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Radio cards

One choice from a few options that need a title and an explanation.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/radio-cards-dark.webp">
  <img alt="Radio cards, a React component: One choice from a few options that need a title and an explanation." src="../../.github/assets/components/radio-cards-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/radio-cards.json
```

Adds `components/uihop/radio-cards.tsx` to your app. Installs `lucide-react@1.96.0`.

## Example

```tsx
import { RadioCards } from "@/components/uihop/radio-cards"

export function StorageChoice() {
  return (
    <RadioCards
      name="storage"
      label="Where should the boat stay this winter?"
      defaultValue="hall"
      options={[
        { value: "hall", title: "Heated hall", description: "Work can go on all winter.", detail: "€310 a month" },
        { value: "yard", title: "Outside, covered", description: "Ready again in April.", detail: "€95 a month" },
      ]}
    />
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Required. The question above the options. |
| `options` | `{ value: string; title: ReactNode; description?: ReactNode; detail?: ReactNode; disabled?: boolean }[]` |  | Required. The detail is a short fact on the right, such as a price. |
| `name` | `string` |  | Sends the value with a form. |
| `value` | `string \| null` |  | The chosen value when you control it. null means nothing is chosen. |
| `defaultValue` | `string` |  | The first value when you do not control it. |
| `onValueChange` | `(value: string) => void` |  | Called when the person chooses. |
| `hint` | `ReactNode` |  | Help below the label. |
| `error` | `ReactNode` |  | What to do next. Shown below the options in place of the hint. |
| `required` | `boolean` | `false` | The browser stops the form while nothing is chosen. |
| `...props` | `ComponentProps<"fieldset">` |  | Native fieldset props, such as disabled. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Moves to the chosen option, or to the first one. |
| Arrow keys | Moves to the next or previous option and chooses it. |
| Space | Chooses the option in focus. |

## When to use it

- Two to five options where the person must compare before choosing: a plan, a role, a delivery method.

## When not to use it

- More than five options. Use Select.
- Short options that explain themselves. Use RadioGroup.
- Choosing several options. Use Checkbox.

## Good to know

- Do not wrap it in a Field. It has its own label, hint and error.
- Always pass name inside a form.
- When an option is disabled, say why in its description.
- Do not put links or buttons inside an option.

## Check after installing

- Tab to the group and change the choice with the arrow keys.
- Submit a form and confirm that the value is sent under its name.

---

[**Try it live**](https://uihop.com/components/radio-cards) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
