<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Load error

Stands where content would be when it did not load. Retries on request, and by itself when the connection returns.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/load-error-dark.webp">
  <img alt="Load error, a React component: Stands where content would be when it did not load. Retries on request, and by itself when the connection returns." src="../../.github/assets/components/load-error-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/load-error.json
```

Adds `components/uihop/load-error.tsx` to your app. Brings along [Button](../button). Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
"use client"
import { LoadError } from "@/components/uihop/load-error"

export function OrdersError({ reload }: { reload: () => Promise<void> }) {
  return (
    <LoadError
      title="Your orders did not load"
      description="You seem to be offline. Check your connection and try again."
      onRetry={reload}
    />
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `string` |  | What did not load. |
| `description` | `ReactNode` |  | Why, and what the person can do. |
| `onRetry` | `() => Promise<unknown> \| void` |  | Loads again. Return the promise, so the button waits for it. Handle its errors yourself. |
| `retryLabel` | `string` | `"Try again"` | The button text. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Enter or Space | Tries again. |

## When to use it

- A page or a large panel has nothing to show because loading failed.

## When not to use it

- An action failed and the content is still there. Use a toast.
- There is simply no data yet. Explain the first step instead.

## Good to know

- Keep the page title above it, so people know where they are.
- Do not show a skeleton during the retry. Keep this component until the data arrives.
- It listens to the browser's online event. Do not add a second retry timer.

## Check after installing

- Turn off the network in the browser tools, load the page, turn it on again and confirm that the content appears by itself.
- Press Try again while offline and confirm that the message says it still did not load.

---

[**Try it live**](https://uihop.com/components/load-error) · [All components](../../README.md#components) · Group: Feedback · Version 0.1.0 · [Source](.)
