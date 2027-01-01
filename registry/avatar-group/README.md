<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Avatar group

Overlapping people with initials, a dashed ring for invited ones and a count for the rest.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/avatar-group-dark.webp">
  <img alt="Avatar group, a React component: Overlapping people with initials, a dashed ring for invited ones and a count for the rest." src="../../.github/assets/components/avatar-group-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/avatar-group.json
```

Adds `components/uihop/avatar-group.tsx` to your app. Installs `@base-ui/react@1.10.0`.

## Example

```tsx
import { Avatar, AvatarGroup } from "@/components/uihop/avatar-group"

const people = [
  { name: "Ines Halden" },
  { name: "Tom Okafor" },
  { name: "lena.fischer@example.com", invited: true },
]

export function Crew() {
  return (
    <div className="flex items-center gap-4">
      <AvatarGroup people={people} max={4} aria-label="Crew" />
      <Avatar name="Priya Nair" size="lg" />
    </div>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `AvatarGroup: people` | `{ name, src?, invited?, id? }[]` |  | Required. In the order they are shown. |
| `AvatarGroup: max` | `number` | `4` | People shown before the count. When only one more is left, that person is shown. |
| `AvatarGroup: total` | `number` | `people.length` | Size of the whole group, when people holds only a part. |
| `AvatarGroup: size, Avatar: size` | `"sm" \| "md" \| "lg"` | `"md"` | 24, 32 or 40px. |
| `Avatar: name` | `string` |  | Required. Gives the initials, the tone and the accessible name. |
| `Avatar: src` | `string` |  | Image address. Initials show until it loads, or if it fails. |
| `Avatar: invited` | `boolean` | `false` | Dashed ring, and ", invited" in the accessible name. |

## When to use it

- Showing who is on something in a small space.

## When not to use it

- When people must read or choose the names. Use a list or a table.

## Good to know

- A name always gets the same tone. Two people can share one, so never use the tone as an identifier.
- The gap between circles has the page background. On another surface, add className="[&>li]:ring-card".
- Next to a visible name, pass aria-hidden to Avatar so that the name is not read twice.

## Check after installing

- Break an image address and confirm that the initials appear.
- Read the count with a screen reader and confirm that it lists the hidden names.

---

[**Try it live**](https://uihop.com/components/avatar-group) · [All components](../../README.md#components) · Group: Data display · Version 0.1.0 · [Source](.)
