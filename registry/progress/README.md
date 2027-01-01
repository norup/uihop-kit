<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Progress

How far one task is, with words for what is happening. For a known and an unknown length, and it keeps its place when the task stops.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/progress-dark.webp">
  <img alt="Progress, a React component: How far one task is, with words for what is happening. For a known and an unknown length, and it keeps its place when the task stops." src="../../.github/assets/components/progress-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/progress.json
```

Adds `components/uihop/progress.tsx` to your app. Installs `@base-ui/react@1.10.0`, `lucide-react@1.96.0`.

## Example

```tsx
import { Progress } from "@/components/uihop/progress"

export function Upload({ sent, total }: { sent: number; total: number }) {
  return <Progress label={sent < total ? "Sending photos" : "Photos sent"} value={sent} max={total} detail={`${sent} of ${total} photos`} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What is happening now. Screen readers hear it again when it changes. |
| `value` | `number \| null` |  | How much is done. null when nobody can tell how long it takes. |
| `max` | `number` | `100` | The value at the end. |
| `detail` | `ReactNode` |  | Something that changes often, such as "3 of 8 photos". Hidden while there is an error. |
| `error` | `ReactNode` |  | Why it stopped, and what is safe. The bar stays where it was. |
| `locale` | `string` | `"en"` | For the percentage. |
| `className` | `string` |  | Added to the outer element. |

## When to use it

- A task takes longer than about two seconds, such as an upload or an import.

## When not to use it

- A limit that is used up, such as storage. Use meter.
- Steps that a person does. Use stepper.

## Good to know

- Never invent a percentage. Pass null until the real amount is known.
- Put numbers that change often in detail, not in label, because every new label is read out.
- Change the label when the task is done. The bar does not do it.
- After an error, put a button below that continues from the same place.

## Check after installing

- Pass 996 of 1000 and confirm that it says 99%, not 100%.
- Pass null and confirm that no percentage is shown.
- Turn on reduced motion and confirm that nothing moves.

---

[**Try it live**](https://uihop.com/components/progress) · [All components](../../README.md#components) · Group: Feedback · Version 0.1.0 · [Source](.)
