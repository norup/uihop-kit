<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Carousel

A row of slides that people swipe. The next slide looks in, so everybody sees that there is more.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/carousel-dark.webp">
  <img alt="Carousel, a React component: A row of slides that people swipe. The next slide looks in, so everybody sees that there is more." src="../../.github/assets/components/carousel-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/carousel.json
```

Adds `components/uihop/carousel.tsx` to your app. Installs `lucide-react@1.96.0`.

## Example

```tsx
import { Carousel } from "@/components/uihop/carousel"

export function Photos({ photos }: { photos: { src: string; alt: string }[] }) {
  return (
    <Carousel label="Photos of Kestrel">
      {photos.map((photo) => <img key={photo.src} src={photo.src} alt={photo.alt} width={1200} height={800} className="rounded-xl" />)}
    </Carousel>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | Says what is inside, such as "Photos of Kestrel". |
| `children` | `ReactNode` |  | One child is one slide. |
| `slideClassName` | `string` |  | Width of a slide. The default is basis-[86%]. Use for example basis-56 to show several. Leave a part of the next slide in view. |
| `messages` | `object` |  | Replace any built-in text, for example to translate it. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Arrow left, Arrow right on the row | Scroll to the next or previous slide. The browser does this. |
| Enter or Space on a button | Go on by as many slides as are in view. |
| Tab | Reach links and buttons inside the slides. |

## When to use it

- Photos of one thing, or a few cards of the same kind on a small screen.

## When not to use it

- Important content that people must not miss. Show it on the page.
- Comparing things side by side. Use a grid or a table.

## Good to know

- It never moves on its own. Do not add a timer.
- One slide fills the width and has no buttons. The buttons also go away when all slides fit.
- It follows dir="rtl" of the page.
- Give pictures a width and a height, so the row does not jump while they load.

## Check after installing

- Press Next until the end. The button stays down and keeps the focus.
- Swipe on a phone. The slide stops at its edge and the count follows.
- Set dir="rtl". The first slide is on the right and Next goes left.
- Give it one child. There are no buttons.

---

[**Try it live**](https://uihop.com/components/carousel) · [All components](../../README.md#components) · Group: Data display · Version 0.1.0 · [Source](.)
