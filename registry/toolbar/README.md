<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Toolbar

Tools in groups. One Tab stop, then the arrow keys. A tool that is on stays down.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/toolbar-dark.webp">
  <img alt="Toolbar, a React component: Tools in groups. One Tab stop, then the arrow keys. A tool that is on stays down." src="../../.github/assets/components/toolbar-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/toolbar.json
```

Adds `components/uihop/toolbar.tsx` to your app. Brings along [Tooltip](../tooltip). Installs `@base-ui/react@1.10.0`.

## Example

```tsx
"use client"

import { useState } from "react"
import { Bold, Undo2 } from "lucide-react"

import { Toolbar, ToolbarButton, ToolbarGroup } from "@/components/uihop/toolbar"

export function SignTools({ onUndo }: { onUndo?: () => void }) {
  const [bold, setBold] = useState(false)
  return (
    <Toolbar label="Sign text">
      <ToolbarGroup label="History">
        <ToolbarButton label="Undo" icon={<Undo2 />} disabled={!onUndo} onClick={onUndo} />
      </ToolbarGroup>
      <ToolbarGroup label="Letters">
        <ToolbarButton label="Bold" icon={<Bold />} pressed={bold} onClick={() => setBold(!bold)} />
      </ToolbarGroup>
    </Toolbar>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `Toolbar: label` | `string` |  | Required. Names the toolbar for screen readers. |
| `ToolbarGroup: label` | `string` |  | Required. Names the group for screen readers. |
| `ToolbarButton: label` | `string` |  | Required. The tooltip of an icon, or the text when there is no icon. |
| `ToolbarButton: icon` | `ReactNode` |  | A 16px icon. |
| `ToolbarButton: pressed` | `boolean` |  | For a tool that is on or off. Leave it out for a tool that only does something. |
| `ToolbarButton: disabled` | `boolean` | `false` | Turned off, but still reached with the arrow keys. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Goes into the toolbar, to the last used tool, and out again. |
| Arrow left, Arrow right | Moves between the tools. After the last one comes the first. |
| Enter, Space | Uses the tool. |

## When to use it

- Four or more small tools for one thing, such as a text, a drawing or a plan.

## When not to use it

- One to three actions. Use Buttons.
- Switching a view. Use SegmentedControl.

## Good to know

- Icons alone only for signs people know, such as bold or undo. Otherwise leave icon out, so that the word is shown.
- On a narrow screen the groups move to the next row. Put the most used group first.
- Phones do not show tooltips, but screen readers always read the label.
- The example also uses lucide-react icons.

## Check after installing

- Tab once into the toolbar, use the arrow keys, and Tab once out.
- Undo until the button turns off and confirm that focus stays on it.

---

[**Try it live**](https://uihop.com/components/toolbar) · [All components](../../README.md#components) · Group: Actions · Version 0.1.0 · [Source](.)
