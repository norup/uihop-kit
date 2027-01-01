<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Banner

One important message about the whole page: a note, a problem, or maintenance with what is down, until when and where to look.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/banner-dark.webp">
  <img alt="Banner, a React component: One important message about the whole page: a note, a problem, or maintenance with what is down, until when and where to look." src="../../.github/assets/components/banner-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/banner.json
```

Adds `components/uihop/banner.tsx` to your app. Installs `lucide-react@1.96.0`.

## Example

```tsx
import { Banner } from "@/components/uihop/banner"

export function Maintenance() {
  return (
    <Banner kind="maintenance" title="Payments are closed for maintenance" until="Back at 14:30" action={<a className="underline" href="https://status.example.com">Look at the status</a>}>
      Bookings work as usual.
    </Banner>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `kind` | `"note" \| "problem" \| "maintenance"` |  | problem means broken now. maintenance means closed on purpose. The default is note. |
| `title` | `ReactNode` |  | What it is about. For maintenance: what is down. |
| `children` | `ReactNode` |  | What it means for the person, and what still works. |
| `until` | `ReactNode` |  | When it is over, as text in the person's own time. |
| `action` | `ReactNode` |  | Where to look or what to do: one link or button. |
| `onDismiss` | `() => void` |  | Shows a close button. Leave it out while something is down. |
| `dismissLabel` | `string` |  | Accessible name of the close button. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Goes to the action, then to the close button. |

## When to use it

- Something that everyone on the page must know.

## When not to use it

- The answer to an action. Use toast.
- A lost connection. Use offline-bar.
- Advertising.

## Good to know

- Show one banner at a time. A problem comes before maintenance, maintenance before a note.
- Render it in the root layout above the header, so the page does not jump later.
- Remember a closed note by its id. A new note must appear again.
- Format until in the time zone of the person. If only the server knows the time, add the zone.
- When the time in until has passed, change the text. An old time destroys trust.

## Check after installing

- Close a note and reload. It does not come back.
- Open the maintenance banner at 320 pixels. What is down and until when are both visible.

---

[**Try it live**](https://uihop.com/components/banner) · [All components](../../README.md#components) · Group: Feedback · Version 0.1.0 · [Source](.)
