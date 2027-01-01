<!-- Made by scripts/build.mjs from item.json. Change that file. -->
# Image crop

Choose the part of a photo for a profile picture: move, zoom and rotate. Gives you a square JPEG.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../.github/assets/components/image-crop-dark.webp">
  <img alt="Image crop, a React component: Choose the part of a photo for a profile picture: move, zoom and rotate. Gives you a square JPEG." src="../../.github/assets/components/image-crop-light.webp" width="100%">
</picture>

## Install

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/image-crop.json
```

Adds `components/uihop/image-crop.tsx` to your app. Brings along [Button](../button). Installs `@base-ui/react@1.10.0`, `lucide-react@1.96.0`.

## Example

```tsx
"use client"
import { ImageCrop } from "@/components/uihop/image-crop"

export function ProfilePhoto({ upload }: { upload: (form: FormData) => Promise<void> }) {
  return (
    <ImageCrop
      onSave={async (photo) => {
        const form = new FormData()
        form.append("photo", photo, "photo.jpg")
        await upload(form)
      }}
    />
  )
}
```

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `onSave` | `(photo: Blob) => Promise<unknown> \| void` |  | Gets the square JPEG. The button waits for the promise. Throw an Error to show its message; the photo and its position stay. |
| `size` | `number` |  | Longest side of the result in pixels. The default is 512. A smaller photo is not made larger. |
| `messages` | `object` |  | Replace any built-in text, for example to translate it. |

## Keyboard

| Keys | What happens |
| --- | --- |
| Arrow keys on the photo | Move the photo by a small step. With Shift, by a large one. |
| Plus, minus on the photo | Change the size. |
| Arrow keys on Zoom | Change the size in steps of 5%. |

## When to use it

- A profile picture or another small square picture.

## When not to use it

- Free crop shapes, filters or drawing on a photo.
- Uploading files as they are. Use file-upload.

## Good to know

- The component opens and draws the photo in the browser. Nothing is sent anywhere until your onSave sends it.
- The result is a new JPEG, so the location and camera data of the original file are not in it. Clear parts become white.
- The result is square. The round window shows what an avatar will show.
- Check type, size and dimensions again on your server.
- HEIC photos open only in browsers that can show them. Others get the message about JPG and PNG.

## Check after installing

- Choose a very wide photo and drag it both ways. The window never shows a gap.
- Choose a text file renamed to .jpg. A message appears, and a photo chosen before stays.
- Rotate once and save. The picture you get is turned the same way.
- Do everything with the keyboard only.
- Let onSave throw. The message appears and the position of the photo is unchanged.

---

[**Try it live**](https://uihop.com/components/image-crop) · [All components](../../README.md#components) · Group: Forms · Version 0.1.0 · [Source](.)
