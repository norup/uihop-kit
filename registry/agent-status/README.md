<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Agent status

What an agent is doing now: working, waiting for you, stuck, done or stopped. The small key stands up when the agent waits for a person.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/agent-status-dark.webp">
  <img alt="Agent status, a React component: What an agent is doing now: working, waiting for you, stuck, done or stopped. The small key stands up when the agent waits for a person." src="../../.github/assets/components/agent-status-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/agent-status.json
```

Adds `components/uihop/agent-status.tsx` to your app. Installs `lucide-react@1.96.0`.

## Example

```tsx
import { AgentStatus } from "@/components/uihop/agent-status"

export function Row() {
  return (
    <p>
      Quote writer <AgentStatus state="waiting" detail="since 08:12" />
    </p>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `state` | `"working" \| "waiting" \| "stuck" \| "done" \| "stopped"` |  | waiting: it can only go on with an answer from a person. stuck: it tried and cannot go on. |
| `detail` | `ReactNode` |  | After the word, such as "for 12 min". |
| `hideLabel` | `boolean` | `false` | Shows only the key. Use it where the word stands beside it already. |
| `messages` | `Partial<{ working, waiting, stuck, done, stopped }>` |  | Replaces any text, for example to translate it. |
| `...props` | `ComponentProps<"span">` |  | Everything else goes to the outer element. |

## When to use it

- A list or a page shows work that an agent does in the background.

## When not to use it

- The progress of one task is known. Show the progress.
- A saved or unsaved text. Use save-status.

## Good to know

- Use waiting only when a person must act. If the agent waits for another system, it is still working.
- It does not announce changes. If a change matters now, say it in one live region for the page.
- It works in server components.

## Check after installing

- Show a waiting and a working agent in grey only and confirm that you can tell them apart.
- Turn on a screen reader and confirm that it says the state when hideLabel is set.

---

[**Try it live**](https://uihop.com/components/agent-status) · [All components](../../README.md#components) · Group: AI workspace · Version 0.1.0 · [Source](.)
