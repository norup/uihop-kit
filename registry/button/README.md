<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Button

Four styles, text and icon sizes, and a pending state that keeps its width.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/button-dark.webp">
  <img alt="Button, a React component: Four styles, text and icon sizes, and a pending state that keeps its width." src="../../.github/assets/components/button-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/button.json
```

Adds `components/uihop/button.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
"use client"

import { useState } from "react"
import { Button } from "@/components/uihop/button"

export function SaveButton({ save }: { save: () => Promise<void> }) {
  const [pending, setPending] = useState(false)

  async function handleClick() {
    setPending(true)
    try {
      await save()
    } finally {
      setPending(false)
    }
  }

  return <Button pending={pending} onClick={handleClick}>Save changes</Button>
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `"primary" \| "secondary" \| "ghost" \| "destructive"` | `"primary"` | Primary is for the one main action on a screen. |
| `size` | `"sm" \| "md" \| "icon" \| "icon-sm"` | `"md"` | The icon sizes are square: 40px and 32px. |
| `pending` | `boolean` | `false` | Shows a spinner and ignores clicks. Keeps the width and the focus. |
| `type` | `"button" \| "submit" \| "reset"` | `"button"` | Set submit for the main button of a form. |
| `...props` | `ComponentProps<"button">` |  | Every native button prop, including ref. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Enter | Presses the button. |
| Space | Presses the button. |

## When to use it

- Something happens on this page: save, send, delete, open a dialog.

## When not to use it

- Going to another page. Use a link with buttonStyles().
- Choosing one of several views. Use tabs.

## Good to know

- The default type is button. Add type="submit" inside a form.
- Put an icon in children: <Button><Plus aria-hidden />Add boat</Button>. Icons are sized to 16px.
- An icon-only button needs an aria-label.
- For a link, use <Link className={buttonStyles({ variant: "secondary" })}>.
- Use one primary button per view.
- Use pending instead of disabled while a request runs, so that the focus is not lost.

## Check after installing

- Tab to the button and confirm that the focus ring is visible.
- Set pending and confirm that clicks and form submits are ignored and the width stays the same.
- Confirm that every icon-only button has an aria-label.

---

[**Try it live**](https://uihop.com/components/button) · [All components](../../README.md#components) · Group: Actions · Version 0.2.0 · [Source](.)
