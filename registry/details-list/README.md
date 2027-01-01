<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Details list

Names and values of one thing, with a copy button where people need it. Missing values say so.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/details-list-dark.webp">
  <img alt="Details list, a React component: Names and values of one thing, with a copy button where people need it. Missing values say so." src="../../.github/assets/components/details-list-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/details-list.json
```

Adds `components/uihop/details-list.tsx` to your app. Brings along [Copy button](../copy-button). Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { DetailsList } from "@/components/uihop/details-list"

export function BoatDetails() {
  return (
    <DetailsList
      items={[
        { name: "Length", value: "11.4 m" },
        { name: "IBAN", value: "NO93 8601 1117 947", copy: "NO9386011117947" },
        { name: "Insurance" },
      ]}
    />
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `{ name, value?, copy? }[]` |  | Required. Names must differ. An empty value shows the text of empty. copy is the exact text to copy and adds the button. |
| `empty` | `string` | `"Not set"` | Stands where a value is missing. |
| `copyLabel` | `(name: string) => string` | `"Copy …"` | The name of a copy button. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Move between copy buttons and links in values. |

## When to use it

- Facts about one boat, order or account that people look up.

## When not to use it

- Many things with the same fields. Use table.
- Values that people edit. Use field.

## Good to know

- Zero and false-like words are values. Only undefined, null and an empty text count as missing.
- Give copy only to values that people paste elsewhere. A button on every row hides the useful ones.

## Check after installing

- Make the list narrow. Values move under their names and nothing is cut off.
- Copy a value that is shown with spaces and check what you paste.

---

[**Try it live**](https://uihop.com/components/details-list) · [All components](../../README.md#components) · Group: Data display · Version 0.1.0 · [Source](.)
