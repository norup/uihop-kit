<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Offline bar

Says what still works without a connection, shows each change that waits, and lets them go one by one when the connection returns.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/offline-bar-dark.webp">
  <img alt="Offline bar, a React component: Says what still works without a connection, shows each change that waits, and lets them go one by one when the connection returns." src="../../.github/assets/components/offline-bar-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/offline-bar.json
```

Adds `components/uihop/offline-bar.tsx`, `hooks/use-online.ts` to your app. Brings along [Button](../button). Needs no npm package beyond React and the shadcn setup.

## Example

```tsx
"use client"
import { OfflineBar } from "@/components/uihop/offline-bar"
import { useOnline } from "@/hooks/use-online"

export function Connection({ waiting }: { waiting: number }) {
  return (
    <OfflineBar online={useOnline()} waiting={waiting}>
      You can still write notes and close jobs. Invoices go out later.
    </OfflineBar>
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `online` | `boolean` |  | From useOnline(), or from your own connection check. |
| `waiting` | `number` | `0` | Changes that are stored on this device and not sent yet. Lower it by one after each confirmed send. |
| `children` | `ReactNode` |  | What still works, and what has to wait. Shown while offline. |
| `failed` | `ReactNode` |  | The connection is back but sending stopped. Say why. Clear it when sending starts again. |
| `onRetry` | `() => Promise<unknown> \| void` |  | Sends the waiting changes again. Handle its errors yourself. |
| `messages` | `Partial<{ offline, waiting, sending, sent, done, failed, retry }>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Added to the visible bar, for example to make it sticky. |
| `useOnline()` | `boolean` |  | The browser's own online and offline events. No requests are made. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Enter or Space | Sends again, when the button has focus. |

## When to use it

- People keep working while the connection is gone, and the app stores their changes.

## When not to use it

- The page needs a connection for everything. Use load-error in the place of the content.
- One field did not save. Use save-status.

## Good to know

- It only shows the state. Your app must store the changes and send them.
- Do not count a change in waiting before it is really stored on the device.
- Say only what truly works offline in this app. Test each thing you name.
- useOnline can be true on a network without internet. Set online to false yourself when your requests fail to connect.
- It stays empty while online, so keep it mounted. It closes by itself 4 seconds after everything is sent.

## Check after installing

- Turn the network off in the browser tools, make two changes, turn it on and confirm that both keys go down and the bar closes.
- Make the server refuse a waiting change and confirm that the bar says how many were not sent.

---

[**Try it live**](https://uihop.com/components/offline-bar) · [All components](../../README.md#components) · Group: Feedback · Version 0.1.0 · [Source](.)
