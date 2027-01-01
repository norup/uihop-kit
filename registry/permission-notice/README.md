<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Permission notice

Why a page is closed for this person, who can open it, and a bell to ask each of them. A bell that was rung stays down.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/permission-notice-dark.webp">
  <img alt="Permission notice, a React component: Why a page is closed for this person, who can open it, and a bell to ask each of them. A bell that was rung stays down." src="../../.github/assets/components/permission-notice-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/permission-notice.json
```

Adds `components/uihop/permission-notice.tsx` to your app. Brings along [Field](../field), [Textarea](../textarea). Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { PermissionNotice, type PermissionHelper } from "@/components/uihop/permission-notice"

export function InvoicesClosed({ owners, ask }: { owners: PermissionHelper[]; ask: (id: string, reason: string) => Promise<void> }) {
  return (
    <PermissionNotice
      title="Invoices are for the office"
      description="You can see bookings and jobs. An owner can add invoices."
      helpers={owners}
      onAsk={(helper, reason) => ask(helper.id, reason)}
    >
      <a href="/bookings" className="underline underline-offset-4">Back to bookings</a>
    </PermissionNotice>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` |  | What is closed. Do not write it as a mistake of the person. |
| `description` | `ReactNode` |  | Why, in one sentence. |
| `helpers` | `{ id, name, detail?, asked? }[]` | `[]` | The people who can open it. asked is when they were asked on an earlier visit, such as "On Tuesday". |
| `onAsk` | `(helper, reason) => Promise<unknown> \| void` |  | Sends the request. Throw an Error with a readable message when it did not work. Without it, the names are shown without bells. |
| `withReason` | `boolean` | `true` | Asks for a few words for the helper. The text stays after a failure. |
| `children` | `ReactNode` |  | Another way on, such as a link back. |
| `messages` | `Partial<{ ask, asked, justNow, reason, failed }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Tab | Moves to the reason, each bell and the way out. |
| Enter or Space | Sends the request to this person, once. |

## When to use it

- A person opens a page or feature that their role does not include.

## When not to use it

- The person will never need it. Do not show the way there.
- They are signed out. Ask them to sign in.
- The plan does not include it. Say what the plan includes.

## Good to know

- The server must refuse the data. This component only explains the refusal.
- If the person may not know that the page exists, show your normal not found page.
- Send helpers only when this person may see their names. If not, pass one helper such as "The owners".
- Store requests on the server and pass asked on the next visit. Remove asked when they may ask again.
- Always give a way on in children.

## Check after installing

- Open the page as a person without the role and confirm in the network panel that the data was not sent.
- Ask one person, reload and confirm that the bell is still down.
- Make the request fail and confirm that the reason is still in the field.

---

[**Try it live**](https://uihop.com/components/permission-notice) · [All components](../../README.md#components) · Group: Feedback · Version 0.1.0 · [Source](.)
