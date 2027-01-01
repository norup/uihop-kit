<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Radio group

One choice from a few short options. The chosen key stays down.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/radio-group-dark.webp">
  <img alt="Radio group, a React component: One choice from a few short options. The chosen key stays down." src="../../.github/assets/components/radio-group-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/radio-group.json
```

Adds `components/uihop/radio-group.tsx` to your app. Installs `lucide-react@1.96.0`.

## Example

```tsx
import { RadioGroup } from "@/components/uihop/radio-group"

export function SlotChoice() {
  return (
    <RadioGroup
      name="slot"
      label="When should we haul Sleipner out?"
      defaultValue="morning"
      options={[
        { value: "morning", label: "Morning", detail: "08:00" },
        { value: "afternoon", label: "Afternoon", detail: "13:30" },
      ]}
    />
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Required. The question above the options. |
| `options` | `{ value: string; label: ReactNode; detail?: ReactNode; disabled?: boolean }[]` |  | Required. The detail is a short fact next to the label, such as a time. |
| `name` | `string` |  | Sends the value with a form. |
| `value` | `string \| null` |  | The chosen value when you control it. null means nothing is chosen. |
| `defaultValue` | `string` |  | The first value when you do not control it. |
| `onValueChange` | `(value: string) => void` |  | Called when the person chooses. |
| `hint` | `ReactNode` |  | Help below the label. |
| `error` | `ReactNode` |  | What to do next. Shown below the options in place of the hint. |
| `layout` | `"keys" \| "list"` | `"keys"` | Keys for two to four short labels. A list for longer ones. |
| `required` | `boolean` | `false` | The browser stops the form while nothing is chosen. |
| `...props` | `ComponentProps<"fieldset">` |  | Native fieldset props, such as disabled. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Moves to the chosen option, or to the first one. |
| Arrow keys | Moves to the next or previous option and chooses it. |
| Space | Chooses the option in focus. |

## When to use it

- Two to five short options that explain themselves: a time of day, a side, a yes or no with a third choice.

## When not to use it

- Options that need a title and an explanation. Use RadioCards.
- More than five options. Use Select.
- Choosing several options. Use Checkbox.

## Good to know

- Do not wrap it in a Field. It has its own label, hint and error.
- Always pass name inside a form.
- When an option is disabled, say why in its detail, such as "Booked".
- Do not put links or buttons inside an option.

## Check after installing

- Tab to the group and change the choice with the arrow keys.
- Submit a form and confirm that the value is sent under its name.

---

[**Try it live**](https://uihop.com/components/radio-group) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
