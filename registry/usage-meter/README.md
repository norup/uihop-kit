<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Usage meter

What is left of a budget, and if the next step fits. The cost of the next step stands on the bar and sticks out over the end when it is too much.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/usage-meter-dark.webp">
  <img alt="Usage meter, a React component: What is left of a budget, and if the next step fits. The cost of the next step stands on the bar and sticks out over the end when it is too much." src="../../.github/assets/components/usage-meter-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/usage-meter.json
```

Adds `components/uihop/usage-meter.tsx`, `components/uihop/usage-rules.ts` to your app. Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
import { UsageMeter } from "@/components/uihop/usage-meter"

export function Budget({ used, limit, next }: { used: number | null; limit: number; next: number | null }) {
  return <UsageMeter label="AI budget for January" used={used} limit={limit} next={next} currency="EUR" resets="on 1 February" />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What is measured, such as "AI budget for January". |
| `used` | `number \| null` |  | Major units, such as 12.4 for €12.40. null when you cannot tell. |
| `limit` | `number \| null` |  | Leave it out when there is no limit. |
| `next` | `number \| null` |  | What the next step will cost. null says that nobody knows. Leave it out when nothing is planned. |
| `unpriced` | `number` | `0` | Finished work whose cost is not in used yet. The meter then says "at least" and "at most". |
| `currency` | `string` |  | ISO 4217 code, such as "EUR". Without it, the amounts are counts. |
| `unit` | `{ one?, few?, many?, other }` |  | For counts: the word after the number, by plural form. |
| `resets` | `string` |  | When the limit starts again, such as "on 1 February". |
| `action` | `ReactNode` |  | What the person can do, such as a button that raises the limit. |
| `locale` | `string` | `"en"` | For numbers, money and plural forms. |
| `messages` | `Partial<{ left, near, atMost, reached, over, used, usedOf, atLeast, lessThan, unknown, unpriced, next, nextTiny, after, afterNothing, short, nextUnknown, resets }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## When to use it

- Work costs money or counts against a limit, and a person decides if they start the next step.

## When not to use it

- Progress of one task. Use a progress bar.
- Several limits of a plan on one page. Show one meter for the tightest limit and a table for the others.

## Good to know

- The meter only shows. Stop work at the limit on the server, and reserve the expected cost before a step starts.
- Pass null when a cost is not known. Never pass 0 for an unknown cost: it looks free.
- Pass amounts in major units. Divide cents first.
- What is left is rounded down and what is missing is rounded up, so the meter never promises too much.
- It turns to "Only … left" when a fifth or less is left. Screen readers hear it once, not after each change.

## Check after installing

- Pass a next step that costs more than what is left and confirm that the text says how much is missing.
- Pass used as null and confirm that no amount is shown as zero.
- Pass 0.004 and confirm that it says "less than".

---

[**Try it live**](https://uihop.com/components/usage-meter) · [All components](../../README.md#components) · Group: AI workspace · Version 0.1.0 · [Source](.)
