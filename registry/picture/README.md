<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Picture

A picture in a frame that has its final size from the start. A missing one says what it shows and can be tried again.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/picture-dark.webp">
  <img alt="Picture, a React component: A picture in a frame that has its final size from the start. A missing one says what it shows and can be tried again." src="../../.github/assets/components/picture-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/picture.json
```

Adds `components/uihop/picture.tsx` to your app. Brings along [Button](../button). Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { Picture } from "@/components/uihop/picture"

export function Hull() {
  return <Picture src="/kestrel.jpg" alt="Kestrel on land, seen from the port side" width={1200} height={800} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `src` | `string \| null` |  | Without an address, the frame says that there is no picture yet. |
| `alt` | `string` |  | Required. What the picture shows. People read it when the picture is missing. Use "" only for decoration. |
| `width, height` | `number` |  | Required. The size of the file in pixels. They give the frame its shape. |
| `caption` | `ReactNode` |  | A line under the picture. |
| `onRetry` | `() => void` |  | Runs with Try again. Get a fresh address here when signed links get too old. |
| `messages` | `Partial<{ none, failed, retry }>` |  | Replaces any text, for example to translate it. |
| `...props` | `ComponentProps<"img">` |  | Such as loading="lazy". className goes to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Enter, Space | On Try again, load the picture again. |

## When to use it

- Photos from people or from storage, which can be slow, missing or out of date.

## When not to use it

- A person or a logo. Use avatar.
- Very small pictures. The text needs about 200px.

## Good to know

- It fills the width of its place. Set the width with className.
- It is a plain img element and does not make smaller files. In Next.js, use next/image for your own fixed pictures, and do not import both under the same name.
- When the shape of the frame and the file differ, the picture is cut at the edges.

## Check after installing

- Slow the network down. The text below does not move when the picture arrives.
- Break the address. The description and Try again appear.

---

[**Try it live**](https://uihop.com/components/picture) · [All components](../../README.md#components) · Group: Data display · Version 0.1.0 · [Source](.)
