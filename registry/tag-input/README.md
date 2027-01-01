<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Tag input

Turn a pasted list into editable tags. Correct one value without starting over.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/tag-input-dark.webp">
  <img alt="Tag input, a React component: Turn a pasted list into editable tags. Correct one value without starting over." src="../../.github/assets/components/tag-input-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/tag-input.json
```

Adds `components/uihop/tag-input.tsx` to your app. Installs `lucide-react@1.96.0`.

## Example

```tsx
import { TagInput } from "@/components/uihop/tag-input"

export function Jobs() {
  return <TagInput label="Jobs" name="jobs" defaultTags={["Hull paint"]} hint="Press Enter to add a job." />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Visible name for the text field. |
| `name` | `string` |  | One entry per value. Read with FormData.getAll(name). |
| `defaultTags` | `string[]` |  | Initial values when uncontrolled. |
| `maxTags` | `number` |  | Reject a paste or commit above this count. Check the complete draft again on submit. |
| `value` | `TagDraft` |  | Committed tags and the editable text as { tags, text }. |
| `onValueChange` | `(draft: TagDraft) => void` |  | Receives every edit, including unfinished text. |
| `split` | `(text: string) => string[]` |  | Split a paste or committed text. Defaults to commas, semicolons and new lines. |
| `validate` | `(tag: string) => string \| undefined` |  | Explain invalid tags. The parent must check all submitted values. |
| `disabled` | `boolean` |  | Locks editing and excludes the field from submission. |
| `hint, error` | `ReactNode` |  | Help below the field. Errors take priority. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Enter, comma, semicolon | Commit the current value. |
| Backspace | With an empty field, move the last tag back into the editor. |
| Tab and Space | Choose an edit or removal button. Focus returns to the field. |

## When to use it

- Several values that people can type or paste.

## When not to use it

- A fixed list where every choice is already known.

## Good to know

- Exact duplicates are combined. Use tagValues(draft) for the current list, including unfinished text. Validate and limit the list on your server.
- A validation message marks the problem. It does not prevent form submission by itself.

## Check after installing

- Paste a list separated by commas and new lines. Exact duplicates appear once.
- Activate an invalid tag, correct it and press Enter.
- Check that Backspace edits the last tag and FormData includes the unfinished value.

---

[**Try it live**](https://uihop.com/components/tag-input) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
