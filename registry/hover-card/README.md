<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Hover card

A preview of the person or thing behind a link. Opens on hover and on keyboard focus.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/hover-card-dark.webp">
  <img alt="Hover card, a React component: A preview of the person or thing behind a link. Opens on hover and on keyboard focus." src="../../.github/assets/components/hover-card-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/hover-card.json
```

Adds `components/uihop/hover-card.tsx` to your app. Installs `@base-ui/react@1.10.0`.

## Example

```tsx
import { HoverCard } from "@/components/uihop/hover-card"

export function Engineer() {
  return (
    <HoverCard content={<><strong>Tom Okafor</strong><br />Engineer, back on Thursday</>}>
      <a href="/people/tom">Tom Okafor</a>
    </HoverCard>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `content` | `ReactNode` |  | Required. Text and pictures. It mounts when the card opens. |
| `children` | `ReactElement` |  | Required. One link to the full page. |
| `side, align` | `string, string` | `"bottom", "start"` | Position next to the link. It moves by itself when there is no room. |
| `delay` | `number` | `450` | Milliseconds before it opens. |
| `className` | `string` |  | Classes for the card, such as another width. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Opens the card of the link that gets focus. |
| Escape | Closes the card. |
| Enter | Follows the link. |

## When to use it

- A quick look at a person, boat or document named in a list or text.

## When not to use it

- A few words of help for a button. Use Tooltip.
- Buttons, links or fields inside the card. Use Popover.

## Good to know

- Phones have no hover: a tap follows the link. Everything in the card must also be on the linked page.
- To load the details only when they are needed, pass a component that loads when it mounts. Reserve its height.
- Do not put controls in the card. The keyboard cannot reach them.

## Check after installing

- Tab to the link and confirm that the card opens, and that Escape closes it.
- Open the page with touch and confirm that the same information is behind the link.

---

[**Try it live**](https://uihop.com/components/hover-card) · [All components](../../README.md#components) · Group: Overlays · Version 0.1.0 · [Source](.)
