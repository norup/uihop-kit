"use client"

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const english = {
  none: "No picture yet",
  failed: "This picture did not load",
  retry: "Try again",
}

export type PictureProps = Omit<ComponentProps<"img">, "src" | "alt" | "width" | "height"> & {
  /** Without an address, the frame says that there is no picture yet. */
  src?: string | null
  /** What the picture shows. People read it when the picture is missing. Use "" only for decoration. */
  alt: string
  /** The size of the file in pixels. It gives the frame its shape before anything has loaded. */
  width: number
  height: number
  caption?: ReactNode
  /** Get a fresh address before the next try, for example when a signed link is too old. */
  onRetry?: () => void
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
}

/** A picture in a frame that has its final size from the start, whatever happens to the file. */
export function Picture({ src, alt, width, height, caption, onRetry, messages, className, ...props }: PictureProps) {
  const t = { ...english, ...messages }
  const [load, setLoad] = useState({ src, attempt: 0, status: "loading" })
  const frame = useRef<HTMLDivElement>(null)
  const image = useRef<HTMLImageElement>(null)
  if (load.src !== src) setLoad({ src, attempt: 0, status: "loading" })
  const finish = (status: "loaded" | "failed") => setLoad((now) => (now.src === src ? { ...now, status } : now))

  // The file can be finished before React listens to it.
  useEffect(() => {
    if (image.current?.complete) finish(image.current.naturalWidth > 0 ? "loaded" : "failed")
  }, [src, load.attempt]) // eslint-disable-line react-hooks/exhaustive-deps

  function retry() {
    // The button goes away, so the frame keeps the focus.
    frame.current?.focus()
    setLoad((now) => ({ ...now, attempt: now.attempt + 1, status: "loading" }))
    onRetry?.()
  }

  const failed = !!src && load.status === "failed"
  return (
    <figure className={cn("w-full min-w-0", className)}>
      <div
        ref={frame}
        tabIndex={-1}
        style={{ aspectRatio: `${width} / ${height}` }}
        className={cn("relative grid w-full place-items-center rounded-xl bg-muted outline-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring", src && load.status === "loading" && "motion-safe:animate-pulse")}
      >
        {src && !failed && (
          <img
            key={`${src} ${load.attempt}`}
            {...props}
            ref={image}
            src={src}
            alt={alt}
            width={width}
            height={height}
            onLoad={() => finish("loaded")}
            onError={() => finish("failed")}
            className="absolute inset-0 size-full rounded-xl object-cover text-transparent"
          />
        )}
        {(!src || failed) && (
          <div className="max-w-sm px-5 py-4 text-center text-sm leading-5 text-pretty text-foreground [overflow-wrap:anywhere]">
            <p role={failed ? "status" : undefined} className="font-medium">{failed ? t.failed : t.none}</p>
            {failed && alt && <p className="mt-0.5 text-muted-foreground">{alt}</p>}
            {failed && <Button variant="secondary" size="sm" className="mt-3" onClick={retry}>{t.retry}</Button>}
          </div>
        )}
      </div>
      {caption && <figcaption className="mt-2 text-sm leading-5 text-muted-foreground [overflow-wrap:anywhere]">{caption}</figcaption>}
    </figure>
  )
}
