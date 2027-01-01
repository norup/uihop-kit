<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Stepper

Shows where a person is in a task with several steps, what needs a fix and the way back. Becomes one compact line where there is little room.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/stepper-dark.webp">
  <img alt="Stepper, a React component: Shows where a person is in a task with several steps, what needs a fix and the way back. Becomes one compact line where there is little room." src="../../.github/assets/components/stepper-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/stepper.json
```

Adds `components/uihop/stepper.tsx` to your app. Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { useState } from "react"
import { Button } from "@/components/uihop/button"
import { Stepper, type Step } from "@/components/uihop/stepper"

const order = [["boat", "Boat"], ["owner", "Owner"], ["photos", "Photos"], ["berth", "Berth"]] as const

export function NewBooking({ hasPhone }: { hasPhone: boolean }) {
  const [current, setCurrent] = useState<string>("boat")
  const [reached, setReached] = useState(0)
  const steps: Step[] = order.map(([id, label], index) => ({
    id,
    label,
    optional: id === "photos",
    status: index > reached ? "todo" : index === reached ? "open" : id === "owner" && !hasPhone ? "error" : "done",
    problem: id === "owner" ? "Phone is missing" : undefined,
  }))
  const at = order.findIndex(([id]) => id === current)
  const next = order[at + 1]?.[0]
  return (
    <>
      <Stepper steps={steps} current={current} onStepChange={setCurrent} />
      <Button disabled={!next} onClick={() => { if (next) setCurrent(next); setReached(Math.max(reached, at + 1)) }}>Continue</Button>
    </>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `steps` | `Step[]` |  | Required. In order. Each has an id and a label. |
| `current` | `string` |  | Required. The id of the step on the screen. |
| `onStepChange` | `(id) => void` |  | Called when a step that is not "todo" is pressed. Without it, and without href, the steps cannot be pressed. |
| `Step: status` | `"todo" \| "open" \| "done" \| "error" \| "skipped"` | `"todo"` | A step that is still "todo" cannot be pressed. Use "open" for the step the person had reached before going back. |
| `Step: problem` | `string` |  | What is wrong in a few words. Shown when the status is "error". |
| `Step: optional` | `boolean` |  | Says so until the step is done or skipped. |
| `Step: href` | `string` |  | The address of the step, if each step is a page. |
| `renderLink` | `(props) => ReactElement` | `a plain link` | Your router link: (props) => <Link {...props} />. |
| `messages` | `object` |  | Replaces any built-in text, for example to translate it. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab, Shift+Tab | Moves through the steps that can be pressed. |
| Enter, Space | Goes to the step. In the compact form it opens and closes the list of steps. A step with an address opens with Enter. |

## When to use it

- A task of three to seven steps that are done in order.
- A task where people go back to check or change something.

## When not to use it

- Pages that can be read in any order. Use tabs.
- One short form. Show it all at once.

## Good to know

- The stepper only shows progress. Your screen keeps the answers when the person goes back, and decides when a step is done.
- Put it above the heading of the step and move focus to that heading after a change.
- It looks at the width of its own container, not of the screen.
- Keep labels to one or two words. Put the full question in the heading.
- Do not add an error to a step the person has not opened yet.
- The example also uses the button item.

## Check after installing

- Finish two steps, go back with the keyboard and confirm that both stay finished and that the step you left can be pressed.
- Give an earlier step the status error and confirm that its problem is readable in the wide and the compact form.
- Put it in a 300px wide container and confirm that the list opens and a finished step can be chosen.

---

[**Try it live**](https://uihop.com/components/stepper) · [All components](../../README.md#components) · Group: Navigation · Version 0.1.0 · [Source](.)
