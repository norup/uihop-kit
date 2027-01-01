"use client"

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import { Slider } from "@base-ui/react/slider"
import { RotateCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const english = {
  choose: "Choose a photo",
  another: "Choose another",
  save: "Use this photo",
  stage: "Photo. Drag it, or move it with the arrow keys. Plus and minus change the size.",
  zoom: "Zoom",
  rotate: "Rotate",
  small: (pixels: number) => `Only ${pixels} pixels wide here. It may look blurry.`,
  unreadable: (name: string) => `${name} could not be opened as a photo. Try a JPG or PNG.`,
  failed: "The photo was not saved. Try again.",
}

export type ImageCropProps = {
  /** Gets a square JPEG. Return a promise to keep the button waiting. Throw an Error to show its message. */
  onSave: (photo: Blob) => Promise<unknown> | void
  /** Longest side of the result in pixels. A smaller photo is never made larger. */
  size?: number
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

/** `x` and `y` say how far the middle of the photo is from the middle of the window. 1 is the width of the window. */
type Photo = { url: string; image: HTMLImageElement; zoom: number; turns: number; x: number; y: number }

const most = 4
const clamp = (n: number, limit: number) => Math.min(limit, Math.max(-limit, n))
const shortSide = ({ image }: Photo) => Math.min(image.naturalWidth, image.naturalHeight)

/** Keeps the window full: the photo cannot be smaller than it or leave a gap. */
function fit(photo: Photo): Photo {
  const zoom = Math.min(most, Math.max(1, photo.zoom))
  const { naturalWidth: w, naturalHeight: h } = photo.image
  const [across, down] = photo.turns % 2 ? [h, w] : [w, h]
  const room = (side: number) => ((side / shortSide(photo)) * zoom - 1) / 2
  return { ...photo, zoom, x: clamp(photo.x, room(across)), y: clamp(photo.y, room(down)) }
}
/** The point in the middle of the window stays there. */
const zoomed = (photo: Photo, zoom: number) => {
  const next = Math.min(most, Math.max(1, zoom))
  return fit({ ...photo, zoom: next, x: (photo.x * next) / photo.zoom, y: (photo.y * next) / photo.zoom })
}

function draw(photo: Photo, size: number) {
  const { image, zoom, turns, x, y } = photo
  const side = Math.max(1, Math.min(size, Math.round(shortSide(photo) / zoom)))
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = side
  const context = canvas.getContext("2d")
  if (!context) return Promise.resolve(null)
  // JPEG has no transparency. Without this, clear parts turn black.
  context.fillStyle = "#fff"
  context.fillRect(0, 0, side, side)
  context.imageSmoothingQuality = "high"
  context.translate((0.5 + x) * side, (0.5 + y) * side)
  context.rotate((turns * Math.PI) / 2)
  const scale = (side * zoom) / shortSide(photo)
  const w = image.naturalWidth * scale, h = image.naturalHeight * scale
  context.drawImage(image, -w / 2, -h / 2, w, h)
  return new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.9))
}

/** Choose the part of a photo for a profile picture. The file never leaves the browser before `onSave`. */
export function ImageCrop({ onSave, size = 512, messages, className }: ImageCropProps) {
  const t = { ...english, ...messages }
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const fingers = useRef(new Map<number, { x: number; y: number }>())
  const newest = useRef(0)
  const edit = (change: (photo: Photo) => Photo) => { if (!saving) setPhoto((now) => now && change(now)) }

  const url = photo?.url
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  // A photo that is still opening when this goes away is released too.
  useEffect(() => () => { newest.current++ }, [])

  async function open(file?: File) {
    if (!file) return
    const turn = ++newest.current
    const next = URL.createObjectURL(file)
    const image = new Image()
    image.src = next
    const ok = await image.decode().then(() => image.naturalWidth > 0, () => false)
    if (!ok || turn !== newest.current) URL.revokeObjectURL(next)
    if (turn !== newest.current) return
    // A photo that is already here stays when the next file cannot be used.
    setError(ok ? "" : t.unreadable(file.name))
    if (ok) setPhoto({ url: next, image, zoom: 1, turns: 0, x: 0, y: 0 })
  }

  async function save() {
    if (!photo) return
    setSaving(true)
    setError("")
    try {
      const blob = await draw(photo, size)
      if (!blob) throw new Error(t.failed)
      await onSave(blob)
    } catch (reason) {
      setError((reason instanceof Error && reason.message) || t.failed)
    } finally {
      setSaving(false)
    }
  }

  function drag(event: PointerEvent) {
    const all = fingers.current
    const before = all.get(event.pointerId)
    if (!before || !frame.current) return
    const now = { x: event.clientX, y: event.clientY }
    const width = frame.current.clientWidth
    const other = [...all].find(([id]) => id !== event.pointerId)?.[1]
    all.set(event.pointerId, now)
    if (!other) return edit((p) => fit({ ...p, x: p.x + (now.x - before.x) / width, y: p.y + (now.y - before.y) / width }))
    const apart = (a: typeof now) => Math.max(1, Math.hypot(a.x - other.x, a.y - other.y))
    edit((p) => zoomed(p, (p.zoom * apart(now)) / apart(before)))
  }
  const lift = (event: PointerEvent) => fingers.current.delete(event.pointerId)

  function keys(event: KeyboardEvent) {
    const by = event.shiftKey ? 0.1 : 0.02
    const [x = 0, y = 0] = { ArrowLeft: [-by, 0], ArrowRight: [by, 0], ArrowUp: [0, -by], ArrowDown: [0, by] }[event.key] ?? []
    const zoom = { "+": 0.1, "=": 0.1, "-": -0.1 }[event.key] ?? 0
    if ((!x && !y && !zoom) || event.metaKey || event.ctrlKey) return
    event.preventDefault()
    edit((p) => (zoom ? zoomed(p, p.zoom + zoom) : fit({ ...p, x: p.x + x, y: p.y + y })))
  }

  const pixels = photo ? Math.round(shortSide(photo) / photo.zoom) : 0
  return (
    <div className={cn("w-full max-w-80 min-w-0 text-foreground", className)}>
      <div
        {...(photo && { role: "application", tabIndex: 0, "aria-label": t.stage, onKeyDown: keys, onPointerMove: drag, onPointerUp: lift, onPointerCancel: lift })}
        onPointerDown={(event) => {
          if (!photo || event.button !== 0) return
          event.currentTarget.setPointerCapture(event.pointerId)
          fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
        }}
        className={cn("overflow-hidden rounded-xl bg-muted p-[9%] outline-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background", photo && "cursor-grab touch-none select-none active:cursor-grabbing")}
      >
        <div ref={frame} className="relative aspect-square">
          {photo && (
            <img
              src={photo.url}
              alt=""
              draggable={false}
              className="absolute max-w-none -translate-1/2"
              style={{ width: `${(photo.image.naturalWidth / shortSide(photo)) * photo.zoom * 100}%`, left: `${50 + photo.x * 100}%`, top: `${50 + photo.y * 100}%`, rotate: `${photo.turns * 90}deg` }}
            />
          )}
          {/* What is outside the window stays in view, only paler, so people see what they leave out. */}
          <div className={cn("absolute inset-0 rounded-full", photo ? "shadow-[0_0_0_100vmax_color-mix(in_oklab,var(--background)_68%,transparent)] outline-2 outline-background" : "border-2 border-dashed border-input bg-background")} />
        </div>
      </div>
      {photo && (
        <div className="mt-3 flex items-center gap-3">
          {/* The padding is half a thumb, so the thumb stays inside at both ends. */}
          <Slider.Root className="min-w-0 flex-1" min={1} max={most} step={0.05} largeStep={0.5} value={photo.zoom} onValueChange={(zoom) => edit((p) => zoomed(p, zoom))}>
            <Slider.Control className="flex h-11 touch-none items-center px-3">
              <Slider.Track className="h-2 w-full rounded-full border border-input bg-muted">
                <Slider.Indicator className="rounded-full bg-primary" />
                <Slider.Thumb aria-label={t.zoom} getAriaValueText={(_, zoom) => `${Math.round(zoom * 100)}%`} className="h-7 w-6 rounded-md border border-input bg-background shadow-[0_4px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] hover:border-foreground/60 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring data-dragging:mt-0.5 data-dragging:shadow-[0_1px_0_color-mix(in_oklab,var(--input)_55%,var(--background))]" />
              </Slider.Track>
            </Slider.Control>
          </Slider.Root>
          <Button variant="secondary" size="icon" aria-label={t.rotate} onClick={() => edit((p) => fit({ ...p, turns: (p.turns + 1) % 4, x: -p.y, y: p.x }))}><RotateCw aria-hidden /></Button>
        </div>
      )}
      <p role="status" className="text-sm leading-5 text-muted-foreground not-empty:mt-3">{photo && pixels < 160 ? t.small(pixels) : null}</p>
      <p role="alert" className="text-sm leading-5 [overflow-wrap:anywhere] text-destructive not-empty:mt-3">{error}</p>
      <div className="mt-4 flex flex-wrap gap-2 [&>button]:grow">
        {/* The same button before and after, so it keeps the focus when a photo appears. */}
        <Button variant={photo ? "secondary" : "primary"} disabled={saving} onClick={() => input.current?.click()}>{photo ? t.another : t.choose}</Button>
        {photo && <Button pending={saving} onClick={save}>{t.save}</Button>}
      </div>
      <input ref={input} type="file" hidden accept="image/*" onChange={(event) => { void open(event.currentTarget.files?.[0]); event.currentTarget.value = "" }} />
    </div>
  )
}
