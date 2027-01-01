<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Skeleton

The shape of what is coming. Text lines take exactly the height of the real text, so nothing jumps.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/skeleton-dark.webp">
  <img alt="Skeleton, a React component: The shape of what is coming. Text lines take exactly the height of the real text, so nothing jumps." src="../../.github/assets/components/skeleton-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/skeleton.json
```

Adds `components/uihop/skeleton.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { Skeleton, SkeletonGroup, SkeletonText } from "@/components/uihop/skeleton"

export function BoatsLoading() {
  return (
    <SkeletonGroup label="Loading boats">
      <div className="flex items-center gap-3 p-4">
        <Skeleton className="size-10" />
        <div className="flex-1">
          <SkeletonText className="max-w-32 text-base" />
          <SkeletonText className="max-w-48 text-sm" />
        </div>
      </div>
    </SkeletonGroup>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `SkeletonGroup label` | `string` |  | Read by screen readers once. Say what is loading. |
| `SkeletonGroup slow` | `ReactNode` |  | Shown on top of the shapes when loading takes long. null turns it off. |
| `SkeletonGroup slowAfter` | `number` |  | When it counts as long, in milliseconds. The default is 8000. |
| `SkeletonText lines` | `number` |  | How many lines. The last of several is shorter. |
| `SkeletonText className` | `string` |  | The text classes of the real text, such as text-sm leading-5. They set the height. |
| `Skeleton className` | `string` |  | The size and the corners of the real thing. |

## When to use it

- A list or a panel whose shape you know before it loads.

## When not to use it

- An action on a button. Use pending on Button.
- A reload of something that is already on the screen. Keep the old content.

## Good to know

- Use the same boxes, gaps and text classes as the real content. Then compare both heights in the browser.
- Show as many rows as usually come, not a full screen.
- Replace the group when loading fails. A skeleton must not stay forever.
- The shapes appear after 200 milliseconds, but take their space at once.

## Check after installing

- Compare the height of the skeleton and of the loaded content. They are equal.
- Load in less than 200 milliseconds. No shape is seen.
- Turn on reduced motion. The shapes stay still.

---

[**Try it live**](https://uihop.com/components/skeleton) · [All components](../../README.md#components) · Group: Feedback · Version 0.1.0 · [Source](.)
