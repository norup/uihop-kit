<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Command menu

Find and do anything from the keyboard: groups, recent commands, search results from your server and commands that ask for a target.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/command-menu-dark.webp">
  <img alt="Command menu, a React component: Find and do anything from the keyboard: groups, recent commands, search results from your server and commands that ask for a target." src="../../.github/assets/components/command-menu-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/command-menu.json
```

Adds `components/uihop/command-menu.tsx`, `components/uihop/command-search.ts` to your app. Brings along [Button](../button). Installs `@base-ui/react@1.10.0`, `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { CommandMenu, CommandMenuTrigger, type CommandGroup } from "@/components/uihop/command-menu"

type Boat = { id: string; name: string; berth: string }

export function YardCommands({ boats, searchBoats, moveBoat }: {
  boats: Boat[]
  searchBoats: (query: string, signal: AbortSignal) => Promise<Boat[]>
  moveBoat: (boat: string, berth: string) => Promise<void>
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const groups = useMemo<CommandGroup[]>(() => [
    { label: "Do", commands: [
      { id: "move", label: "Move a boat", next: { placeholder: "Which boat?", groups: [{ commands: boats.map((boat) => ({
        id: boat.id, label: boat.name, detail: `Berth ${boat.berth}`,
        next: { placeholder: "New berth", groups: [{ commands: ["A09", "C03"].map((berth) => ({ id: berth, label: berth, onSelect: () => moveBoat(boat.id, berth) })) }] },
      })) }] } },
      { id: "invoice", label: "Send invoice", disabledReason: "The customer has no email address yet." },
    ] },
    { label: "Go to", commands: [{ id: "calendar", label: "Calendar", keywords: ["dates"], onSelect: () => router.push("/calendar") }] },
  ], [boats, moveBoat, router])
  return (
    <>
      <CommandMenuTrigger onClick={() => setOpen(true)} />
      <CommandMenu
        open={open}
        onOpenChange={setOpen}
        groups={groups}
        onSearch={async (query, signal) => [{ label: "Boats", commands: (await searchBoats(query, signal)).map((boat) => ({ id: `open-${boat.id}`, label: boat.name, detail: `Berth ${boat.berth}`, onSelect: () => router.push(`/boats/${boat.id}`) })) }]}
      />
    </>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `CommandMenu: open, onOpenChange` | `boolean, (open) => void` |  | Required. The menu also calls onOpenChange for its hotkey. |
| `CommandMenu: groups` | `{ label?, commands }[]` |  | Commands you know now. The menu filters and orders them. Keep the array stable with useMemo when it is long. |
| `CommandMenu: onSearch` | `(query, signal) => Promise<CommandGroup[]>` |  | Finds more, for example on your server. Called 150ms after the last letter. Return only matches. Throw to show that the search failed. |
| `CommandMenu: recent` | `Command[]` |  | Shown first while nothing is typed. The menu does not remember anything by itself. |
| `CommandMenu: whenEmpty` | `(query) => Command[]` |  | What to offer when nothing matches, such as adding what was typed. |
| `CommandMenu: onLateError` | `(error, command) => void` |  | Called when a command fails after the menu was closed. Show a toast. |
| `CommandMenu: hotkey` | `string \| false` | `"k"` | The letter used with Command or Ctrl. |
| `CommandMenu: placeholder` | `string` | `"Find or do anything"` | Text in the empty search field. |
| `CommandMenu: messages` | `object` |  | Replaces any built-in text, for example to translate it. |
| `Command` | `{ id, label, detail?, icon?, keywords?, keys?, disabledReason?, onSelect?, next? }` |  | `onSelect` runs it. If it returns a promise, the menu waits, shows an error next to the command and allows another try. `next` asks for a target first. |
| `Command: next` | `{ placeholder?, groups?, onSearch? }` |  | The second level. Here onSearch is also called with an empty query, so targets can load at once. |
| `CommandMenuTrigger` | `button props, hotkey` |  | A button that looks like a search field and shows the hotkey. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Command+K, Ctrl+K | Opens and closes the menu. |
| Up, Down | Moves through the commands, including disabled ones, so their reason can be read. |
| Enter | Runs the command or asks for its target. After a failure it tries again. |
| Backspace in an empty field | Lets go of the last chosen command and brings back what was typed before. |
| Escape | Goes back one level, then closes and returns focus. |

## When to use it

- An app with many pages, records and actions that people use every day.
- A quick way to do something with a record that is not on the screen.

## When not to use it

- The only way to reach an action. Many people never open it.
- Choosing a value in a form. Use a combobox.

## Good to know

- Every id must be different across groups and search results. A repeated id is shown once.
- Leave out commands that the person may never use. Use disabledReason for those they cannot use now.
- Check permission again on the server. Hiding a command does not protect it.
- `keys` only shows a shortcut. Your app must listen for it.
- Command.icon is a React element, so create commands in a client component.
- Ask before something that cannot be undone: close the menu and open an alert dialog from onSelect.
- The menu shows at most 50 commands in a group and says how many there are.

## Check after installing

- Press Command+K or Ctrl+K, run a command with Enter and confirm that focus returns.
- Choose a command with a target, press Backspace in the empty field and confirm that the earlier search is back.
- Make onSearch throw and confirm that local commands still work and Try again searches again.
- Make onSelect reject and confirm that the message is shown and Enter runs it again.
- Open it at 375px wide and confirm that it fills the screen above the keyboard.

---

[**Try it live**](https://uihop.com/components/command-menu) · [All components](../../README.md#components) · Group: Overlays · Version 0.1.0 · [Source](.)
