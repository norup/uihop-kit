<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Avatar

One person or one company. Initials stand in for a picture that is loading, missing or broken.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/avatar-dark.webp">
  <img alt="Avatar, a React component: One person or one company. Initials stand in for a picture that is loading, missing or broken." src="../../.github/assets/components/avatar-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/avatar.json
```

Adds `components/uihop/avatar.tsx` to your app. Brings along [Avatar group](../avatar-group). Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { Avatar } from "@/components/uihop/avatar"

export function Owner() {
  return (
    <p className="flex items-center gap-3">
      <Avatar name="Halden Yard AS" kind="company" aria-hidden />
      Halden Yard AS
    </p>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `name` | `string` |  | Required. The full name, or an email address. Gives the initials, the tone and the accessible name. |
| `kind` | `"person" \| "company"` | `"person"` | A person is round. A company is square and shows its whole logo on white. |
| `src` | `string` |  | Address of the picture. Initials show until it has loaded, or if it fails. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 24, 32 or 40px. |
| `invited` | `boolean` | `false` | Someone who has not joined yet: a dashed ring, and ", invited" in the accessible name of a person. |

## When to use it

- Beside the name of a person or a company, in a list, a heading or a menu.

## When not to use it

- Several people in a small space. Use AvatarGroup from avatar-group.
- A large photo. Use image.

## Good to know

- It builds on the Avatar of avatar-group and looks the same for a person. Use this one when companies appear too.
- Next to a visible name, pass aria-hidden, so that the name is not read twice.
- For a deleted account, pass a name such as "Former member", never an empty text.
- It works in server components.

## Check after installing

- Break a picture address and confirm that the initials appear.
- Give it a wide logo and confirm that nothing is cut off.

---

[**Try it live**](https://uihop.com/components/avatar) · [All components](../../README.md#components) · Group: Data display · Version 0.1.0 · [Source](.)
