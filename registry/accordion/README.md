<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Accordion

Rows that open for more detail. A closed row can already show the short answer.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/accordion-dark.webp">
  <img alt="Accordion, a React component: Rows that open for more detail. A closed row can already show the short answer." src="../../.github/assets/components/accordion-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/accordion.json
```

Adds `components/uihop/accordion.tsx` to your app. Installs `lucide-react@1.96.0`.

## Example

```tsx
import { Accordion, AccordionItem } from "@/components/uihop/accordion"

export function Storage() {
  return (
    <Accordion>
      <AccordionItem title="Price" detail="€890">For boats up to 10 metres, from October to April.</AccordionItem>
      <AccordionItem title="Insurance" detail="Yours">Your own policy covers the boat on land.</AccordionItem>
    </Accordion>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `AccordionItem: title` | `ReactNode` |  | Required. What the row is about. |
| `AccordionItem: detail` | `ReactNode` |  | The answer in a few words, visible while the row is closed. |
| `AccordionItem: defaultOpen` | `boolean` | `false` | Starts open. |
| `AccordionItem: ...props` | `ComponentProps<"details">` |  | Native props, such as id and onToggle. The same name on several items keeps only one open. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Moves between the rows. |
| Enter, Space | Opens or closes the row. |

## When to use it

- Detail that only some people need, such as conditions or questions and answers.

## When not to use it

- Something everybody must read. Show it.
- A few views of the same object. Use Tabs.

## Good to know

- Use detail where a short answer exists. Many people then need not open the row.
- It uses the browser's details element and works without client code. Closed content stays in the page, so do not hide secrets there.

## Check after installing

- Open a row with Enter and close it with Space.
- Turn off JavaScript and confirm that the rows still open.

---

[**Try it live**](https://uihop.com/components/accordion) · [All components](../../README.md#components) · Group: Data display · Version 0.1.0 · [Source](.)
