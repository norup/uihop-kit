<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Sources

Shows which source supports each sentence of an answer. The line under a sentence breaks when its source no longer says it.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/sources-dark.webp">
  <img alt="Sources, a React component: Shows which source supports each sentence of an answer. The line under a sentence breaks when its source no longer says it." src="../../.github/assets/components/sources-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/sources.json
```

Adds `components/uihop/sources.tsx`, `components/uihop/source-rules.ts` to your app. Brings along [Button](../button), [Popover](../popover). Installs `lucide-react@1.96.0`.

## Example

```tsx
import { Sources, type AnswerPart, type Source } from "@/components/uihop/sources"

const sources: Source[] = [{ id: "prices", title: "Slip prices", url: "https://harbour.example/prices" }]
const answer: AnswerPart[] = [
  { text: "A night costs €38. ", citations: [{ source: "prices", status: "changed", quote: "€46 per night from 1 January." }] },
  { text: "Call before you arrive." },
]

export function Answer() {
  return <Sources answer={answer} sources={sources} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `answer` | `{ text, citations?: { source, status?, quote? }[] }[]` |  | The answer, cut into sentences, with the spaces between them. Leave it out to show only the list. |
| `sources` | `{ id, title, url? }[]` |  | In the order of their numbers. url becomes a link only when it is a full http or https address without a user name. |
| `writing` | `boolean` | `false` | The answer still grows. Sources that are not here yet are then not called missing. |
| `messages` | `Partial<{ title, supports, partly, changed, gone, unchecked, missing, untitled, mark, passage, passageNow, passageSaved, noPassage, missingText, open, newTab, unsafe, all, none, close }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Goes to the next source number or link. |
| Enter or Space | On a number: shows the passage from the source. |
| Escape | Closes the passage and returns to the number. |

## When to use it

- An answer uses documents or web pages, and a person must be able to check it before using it.

## When not to use it

- You only have links and never compared them with the text. Show plain links, or leave status out so they say "Not checked".

## Good to know

- status is a claim about the world. Set it from a real comparison of the sentence with the page, never from what the model says about itself.
- status: supports, partly, changed (the page can be read but does not say this any more), gone (the page cannot be read), unchecked. Without status it is unchecked.
- quote is what the source says. For changed, pass what it says now. For gone, pass the copy from when it was read.
- A citation whose source is not in sources is shown as "Source not found". Do not remove it: the person should know that it was invented.
- Pages change. Check again when an old answer is opened, on your server.

## Check after installing

- Set one citation to "changed" and confirm that its sentence, number and list row all look different.
- Pass a source with the address javascript:alert(1) and confirm that it is not a link.
- Open a number with the keyboard, press Escape and confirm that the focus is on the number again.

---

[**Try it live**](https://uihop.com/components/sources) · [All components](../../README.md#components) · Group: AI workspace · Version 0.1.0 · [Source](.)
