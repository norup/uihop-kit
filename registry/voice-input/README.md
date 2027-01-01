<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Voice input

A text field that can also listen. While the key is down, the microphone is on.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/voice-input-dark.webp">
  <img alt="Voice input, a React component: A text field that can also listen. While the key is down, the microphone is on." src="../../.github/assets/components/voice-input-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/voice-input.json
```

Adds `components/uihop/voice-input.tsx` to your app. Brings along [Field](../field), [Textarea](../textarea). Installs `lucide-react@1.96.0`.

## Example

```tsx
import { VoiceInput } from "@/components/uihop/voice-input"

export function Report() {
  return <VoiceInput label="What did you do today?" name="report" hint="Your browser may send the sound to its maker to turn it into text." />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Visible name of the field. |
| `hint, error` | `ReactNode` |  | Help below the field. An error takes its place. |
| `name` | `string` |  | Name of the text in FormData. |
| `value, defaultValue` | `string` |  | The text, controlled or not. |
| `onValueChange` | `(text: string) => void` |  | Called for typed and for spoken text, also while words are still being recognized. |
| `lang` | `string` |  | Language of the speech, such as nb-NO. The default is the language of the browser. |
| `recognizer` | `(new () => Recognizer) \| null` |  | Another recognizer with the same methods, for example in a test. null turns dictation off. |
| `messages` | `object` |  | Replace any built-in text, for example to translate it. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Enter or Space on Dictate | Turn the microphone on. The same key turns it off. |
| Any typing in the field | Turns the microphone off and keeps the text. |

## When to use it

- Longer text that people write with dirty or busy hands, or on a phone.

## When not to use it

- Passwords, codes, card numbers and other secrets.
- Voice messages or calls. This gives text only and keeps no recording.

## Good to know

- It uses SpeechRecognition of the browser. Some browsers, Chrome among them, send the sound to a server of their maker to recognize it. Do not tell people that it stays on the device. Say it in the hint and in your privacy text.
- Where the browser has no SpeechRecognition, the button is absent and the field works as usual.
- The microphone opens only after a press on Dictate. It closes on Stop, on typing, when the tab is hidden and when the component goes away.
- Browsers allow the microphone only on HTTPS and on localhost. A Permissions-Policy header with microphone=() blocks it too.
- Recognition makes mistakes. Let people read the text before you send it.

## Check after installing

- Press Dictate and allow the microphone. The key stays down and the field has a strong outline until you stop.
- Put the cursor in the middle of a text and dictate. The words go there and nothing is lost.
- Type while it listens. The microphone goes off and the text stays.
- Refuse the microphone. A message says what to do and the field still works.
- Open it in a browser without SpeechRecognition. Only the field is there.

---

[**Try it live**](https://uihop.com/components/voice-input) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
