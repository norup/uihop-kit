<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Colour input

Pick a swatch, use the device picker or paste a hex value. See which text colour reads best and its contrast ratio.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/color-input-dark.webp">
  <img alt="Colour input, a React component: Pick a swatch, use the device picker or paste a hex value. See which text colour reads best and its contrast ratio." src="../../.github/assets/components/color-input-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/color-input.json
```

Adds `components/uihop/color-input.tsx` to your app. Installs `lucide-react@1.96.0`.

## Example

```tsx
import { ColorInput } from "@/components/uihop/color-input"

export function HullColour() {
  return <ColorInput label="Hull colour" name="hull" defaultValue="#2347D9" />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Visible name for the whole group. |
| `name` | `string` |  | Submits the valid colour as #RRGGBB. |
| `value` | `string` |  | Controlled draft, including unfinished input. |
| `defaultValue` | `string` | `#FFC629` | Initial colour when uncontrolled. |
| `onValueChange` | `(text: string) => void` |  | Receives every edit. Use colorInfo(text) for a validated colour, text ink and contrast ratio. |
| `presets` | `{ label: string, value: string }[]` |  | Named, distinct hex swatches. Pass an empty array for custom colours only. |
| `disabled` | `boolean` |  | Locks the whole group and leaves it out of form data. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Visit swatches, the device picker and the hex field. |
| Enter or Space | Pick the focused swatch or open the device picker. |

## When to use it

- Choosing one opaque brand, label or product colour.

## When not to use it

- Transparency, gradients or choosing two independent colours.

## Good to know

- Use its own label. The displayed ratio compares black or white text against the selected solid colour only.
- The controlled value can contain arbitrary text. Apply only colorInfo(value)?.hex to CSS. Validate again on the server.

## Check after installing

- Select Cobalt by keyboard and confirm the check moves and the text turns white.
- Paste #fc0 and leave the field. Expect #FFCC00 and black text.
- Submit an invalid value. Keep the text, explain the format and block submission.
- Check FormData for the expanded hex value and no value when disabled.

---

[**Try it live**](https://uihop.com/components/color-input) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
