<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Limit notice

A limit is reached. Shows what stopped, what still works, and the ways on with their cost.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/limit-notice-dark.webp">
  <img alt="Limit notice, a React component: A limit is reached. Shows what stopped, what still works, and the ways on with their cost." src="../../.github/assets/components/limit-notice-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/limit-notice.json
```

Adds `components/uihop/limit-notice.tsx` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
"use client"
import { LimitNotice } from "@/components/uihop/limit-notice"

export function PlacesFull({ addPlaces }: { addPlaces: () => Promise<void> }) {
  return (
    <LimitNotice
      title="All 8 boat places are used"
      description="Petrel was not added."
      stopped={["New boats"]}
      works={["Bookings", "Jobs", "Invoices"]}
      options={[
        { id: "archive", label: "Archive a boat", detail: "Free, its history stays", href: "/boats" },
        { id: "more", label: "Add 5 places", detail: "€9 more each month", onChoose: addPlaces },
      ]}
    />
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` |  | What is full, with the number. |
| `description` | `ReactNode` |  | What happened to the last action, or when the limit starts again. |
| `stopped` | `readonly string[]` |  | What does not work now. Short names, each used once. |
| `works` | `readonly string[]` |  | What goes on as before. Short names, each used once. |
| `options` | `{ id, label, detail?, href?, onChoose? }[]` |  | The ways on, the one that helps most first. detail says the cost or the result. |
| `children` | `ReactNode` |  | For example who can raise the limit, when this person cannot. |
| `messages` | `Partial<{ stopped, works, failed }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Goes through the options. |
| Enter or Space | Chooses the option. |

## When to use it

- An action was refused because a plan, a storage or a number of uses is full.

## When not to use it

- The limit is near but not reached. Use usage-meter.
- The person has no right to the action. Use permission-notice.

## Good to know

- Only list things in works that you have checked on the server. The person will rely on it.
- If there is a free way on, show it, and put it first when it solves the problem.
- Say the full cost in detail before the click. Leave out options that this person may not choose.
- Keep what the person typed, and repeat the refused action after the limit is raised.
- Check the limit on the server. This notice protects nothing.

## Check after installing

- Reach the limit. The refused action, its text and the options are on the screen.
- Make the paid option fail. The message says that nothing changed.
- Open it as someone who cannot change the plan. No paid option is shown.

---

[**Try it live**](https://uihop.com/components/limit-notice) · [All components](../../README.md#components) · Group: Feedback · Version 0.1.0 · [Source](.)
