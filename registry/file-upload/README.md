<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# File upload

Drop or choose files. Each one has its own progress, failure and second try, and limits are explained before and after.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/file-upload-dark.webp">
  <img alt="File upload, a React component: Drop or choose files. Each one has its own progress, failure and second try, and limits are explained before and after." src="../../.github/assets/components/file-upload-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/file-upload.json
```

Adds `components/uihop/file-upload.tsx` to your app. Brings along [Button](../button). Installs `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { FileUpload } from "@/components/uihop/file-upload"
import { sendFile } from "./send-file" // Yours: (file, { signal, onProgress }) => Promise<string>

export function Papers() {
  return <FileUpload label="Photos and papers" name="papers" upload={sendFile} accept={[".pdf", ".jpg", ".png"]} maxSize={10_000_000} maxFiles={5} />
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | Visible name of the group. |
| `upload` | `(file: File, options: { signal: AbortSignal; onProgress: (part: number) => void }) => Promise<string>` |  | Sends one file and returns its id or address. Call onProgress with 0 to 1, stop when signal aborts, and throw an Error with a readable message. |
| `onFilesChange` | `(files: UploadFile[]) => void` |  | Called after every change with every file, its status, error and result. |
| `accept` | `readonly string[]` |  | Allowed endings, such as [".pdf", ".jpg"]. .jpeg counts as .jpg. |
| `maxSize` | `number` |  | The largest size of one file, in bytes. |
| `maxFiles` | `number` |  | How many files fit. Failed files do not take a place. |
| `name` | `string` |  | One entry for each uploaded file, with the string that upload returned. |
| `locale` | `string` | `"en"` | How sizes and lists are written. |
| `messages` | `Partial<Messages>` |  | Replaces any text, for example to translate it. |
| `className` | `string` |  | Goes to the outer element. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Enter or Space | On Choose files, opens the file window of the computer. |
| Tab | Goes through the second try and the cross of each file. After a file is removed, focus moves to the next one. |

## When to use it

- Files that are sent at once, before the form around them.

## When not to use it

- One small file that goes with the form. A native file input is enough.
- A profile picture that needs cropping.

## Good to know

- The component makes no request itself. The upload function decides where files go.
- Three files are sent at the same time. The others wait.
- Do not let people send the form while a file has the status waiting or uploading. Watch onFilesChange.
- Removing an uploaded file only takes it off this list. Delete it from storage yourself.
- The limits here help people. Check type, size and access again on the server, because file names can lie.
- To show progress, use XMLHttpRequest in your upload function. Without onProgress, the row says only that it is uploading.

## Check after installing

- Make upload fail once, press Try again, and confirm that only this file is sent again.
- Add a file that is too large. It stays in the list with the reason and is never sent.
- Cancel a running upload and confirm that signal aborts.

---

[**Try it live**](https://uihop.com/components/file-upload) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
