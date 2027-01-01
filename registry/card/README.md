<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Card

One thing that people can recognise, open or act on. The whole card opens it, and its buttons still work.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/card-dark.webp">
  <img alt="Card, a React component: One thing that people can recognise, open or act on. The whole card opens it, and its buttons still work." src="../../.github/assets/components/card-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/card.json
```

Adds `components/uihop/card.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { Card } from "@/components/uihop/card"

export function BoatCard() {
  return (
    <Card title={<a href="/boats/kestrel">Kestrel</a>} detail="Hall B, place 4">
      Launch on 14 March
    </Card>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` |  | Required. The name of the thing. A link or button in here covers the whole card. |
| `detail` | `ReactNode` |  | One line that tells it apart from the others. |
| `end` | `ReactNode` |  | A status or a number at the end of the title row. |
| `children` | `ReactNode` |  | What a person needs to decide. |
| `actions` | `ReactNode` |  | Buttons for this thing. |
| `level` | `2 \| 3 \| 4` | `3` | Level of the heading. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Reach the title link, then the buttons. |
| Enter | Open. |

## When to use it

- A few things that people compare side by side.

## When not to use it

- More than about ten things. Use list or table.
- A border around a part of a page. Use a heading and space.
- Inside another card.

## Good to know

- Put your router link in title. Do not wrap the card in a link: buttons inside a link do not work.
- Links in children lie under the link of the card. Put them in actions.
- It works in server components.

## Check after installing

- Click an empty part of a card with a link. It opens. A button in it does only its own job.
- Tab to the title. The whole card shows the focus.

---

[**Try it live**](https://uihop.com/components/card) · [All components](../../README.md#components) · Group: Data display · Version 0.1.0 · [Source](.)
