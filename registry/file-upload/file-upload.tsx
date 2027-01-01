"use client"

import { useEffect, useId, useRef, useState, type DragEvent, type ReactNode } from "react"
import { Check, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const english = {
  drop: "Drop files here, or",
  letGo: "Let go to add them",
  choose: "Choose files",
  upTo: (size: string) => `up to ${size} each`,
  atMost: (count: number) => `${count} files at most`,
  full: (count: number) => `All ${count} places are taken. Remove a file to add another.`,
  wrongType: (types: string) => `Not uploaded. Use ${types}.`,
  tooLarge: (size: string, limit: string) => `Not uploaded. It is ${size}, and the limit is ${limit}.`,
  empty: "Not uploaded. The file is empty.",
  folder: "Not uploaded. Open the folder and drop the files inside it.",
  tooMany: (count: number) => `Not uploaded. Only ${count} files fit. Remove one, then try again.`,
  failed: "Not uploaded. Try again.",
  waiting: "Waiting",
  uploading: "Uploading…",
  progress: (percent: number, size: string) => `${percent}% of ${size}`,
  finishing: "Finishing…",
  done: (size: string) => `Uploaded, ${size}`,
  retry: "Try again",
  retryAll: (count: number) => `Try ${count} again`,
  cancel: (name: string) => `Cancel ${name}`,
  remove: (name: string) => `Remove ${name}`,
  summary: (done: number, all: number, failed: number) => `${done} of ${all} uploaded${failed ? `, ${failed} not uploaded` : ""}`,
}

export type UploadFile = {
  id: string
  file: File
  status: "waiting" | "uploading" | "done" | "failed"
  /** From 0 to 1. Missing until your upload function reports it. */
  progress?: number
  error?: string
  /** The file breaks a limit, so trying again cannot help. */
  refused?: boolean
  /** What your upload function returned. */
  result?: string
}

export type FileUploadProps = {
  label: ReactNode
  /** Sends one file. Return its id or address. Throw an Error with a message that people can read. */
  upload: (file: File, options: { signal: AbortSignal; onProgress: (part: number) => void }) => Promise<string>
  /** Called after every change, with every file in the list. */
  onFilesChange?: (files: UploadFile[]) => void
  /** Endings, such as [".pdf", ".jpg"]. */
  accept?: readonly string[]
  /** In bytes, for each file. */
  maxSize?: number
  maxFiles?: number
  /** Sends the result of each uploaded file with a form. */
  name?: string
  locale?: string
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

const atOnce = 3
const ending = (name: string) => name.toLowerCase().match(/\.[^.]+$/)?.[0].replace(".jpeg", ".jpg") ?? ""
const hasFiles = (event: { dataTransfer: DataTransfer | null }) => !!event.dataTransfer?.types.includes("Files")

/** Every file has its own progress, failure and second try. One bad file never stops the others. */
export function FileUpload({ label, upload, onFilesChange, accept, maxSize, maxFiles, name, locale = "en", messages, className }: FileUploadProps) {
  const t = { ...english, ...messages }
  const id = useId()
  const [files, setFiles] = useState<UploadFile[]>([])
  const [over, setOver] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const choose = useRef<HTMLButtonElement>(null)
  // Uploads finish long after the render that started them, so they read the newest list and functions here.
  const list = useRef<UploadFile[]>([])
  const running = useRef(new Map<string, AbortController>())
  const count = useRef(0)
  const latest = useRef({ upload, onFilesChange })
  useEffect(() => { latest.current = { upload, onFilesChange } })
  useEffect(() => {
    const uploads = running.current
    // A file that misses the box would open in the browser and replace the page.
    const keepPage = (event: globalThis.DragEvent) => { if (hasFiles(event)) event.preventDefault() }
    window.addEventListener("dragover", keepPage)
    window.addEventListener("drop", keepPage)
    return () => {
      window.removeEventListener("dragover", keepPage)
      window.removeEventListener("drop", keepPage)
      list.current = []
      uploads.forEach((stop) => stop.abort())
      uploads.clear()
    }
  }, [])

  const types = accept && new Intl.ListFormat(locale, { type: "disjunction" }).format(accept.map((end) => end.slice(1).toUpperCase()))
  function size(bytes: number) {
    const [n, unit] = bytes < 1e6 ? [Math.max(1, Math.round(bytes / 1e3)), "kilobyte"] : [bytes / 1e6, "megabyte"]
    return new Intl.NumberFormat(locale, { style: "unit", unit, maximumFractionDigits: n < 10 ? 1 : 0 }).format(n).replace(" ", "\u00a0")
  }

  function put(next: UploadFile[]) {
    list.current = next
    setFiles(next)
    latest.current.onFilesChange?.(next)
  }
  const patch = (key: string, part: Partial<UploadFile>) => put(list.current.map((item) => (item.id === key ? { ...item, ...part } : item)))

  /** Checks a file against the limits and the places that the other files leave. */
  function check(file: File, others: UploadFile[]): Pick<UploadFile, "status" | "error" | "refused"> {
    const refuse = (error: string) => ({ status: "failed" as const, error, refused: true })
    if (accept && !accept.map(ending).includes(ending(file.name))) return refuse(t.wrongType(types ?? ""))
    if (!file.size) return refuse(t.empty)
    if (maxSize && file.size > maxSize) return refuse(t.tooLarge(size(file.size), size(maxSize)))
    if (maxFiles && others.filter((item) => item.status !== "failed").length >= maxFiles) return { status: "failed", error: t.tooMany(maxFiles) }
    return { status: "waiting", error: undefined }
  }

  function add(picked: File[], folders: File[] = []) {
    const next = [...list.current]
    for (const file of picked) {
      const same = next.findIndex((item) => item.file.name === file.name && item.file.size === file.size && item.file.lastModified === file.lastModified)
      const old = next[same]
      // Choosing a failed file again is another try. A file that is already here is not added twice.
      if (old && old.status !== "failed") continue
      const item = { id: old?.id ?? `${id}-${count.current++}`, file, ...(folders.includes(file) ? { status: "failed" as const, error: t.folder, refused: true } : check(file, next)) }
      if (old) next[same] = item
      else next.push(item)
    }
    put(next)
    startNext()
  }

  function retry(items: UploadFile[]) {
    for (const item of items) patch(item.id, check(item.file, list.current.filter((other) => other.id !== item.id)))
    startNext()
  }

  function startNext() {
    const free = Math.max(0, atOnce - running.current.size)
    for (const item of list.current.filter((file) => file.status === "waiting").slice(0, free)) void send(item)
  }

  async function send({ id: key, file }: UploadFile) {
    const stop = new AbortController()
    running.current.set(key, stop)
    patch(key, { status: "uploading", progress: undefined })
    const mine = () => running.current.get(key) === stop
    try {
      const result = await latest.current.upload(file, {
        signal: stop.signal,
        onProgress: (part) => { if (mine()) patch(key, { progress: Math.min(1, Math.max(0, part)) }) },
      })
      if (mine()) patch(key, { status: "done", result })
    } catch (reason) {
      if (mine()) patch(key, { status: "failed", error: (reason instanceof Error && reason.message) || t.failed })
    }
    if (mine()) running.current.delete(key)
    startNext()
  }

  function remove(key: string) {
    running.current.get(key)?.abort()
    running.current.delete(key)
    const at = list.current.findIndex((item) => item.id === key)
    const next = list.current.filter((item) => item.id !== key)
    // The pressed button goes away, so focus moves to the next file.
    const neighbour = next[at] ?? next[at - 1]
    if (neighbour) document.getElementById(neighbour.id)?.focus()
    else choose.current?.focus()
    put(next)
    startNext()
  }

  function drop(event: DragEvent) {
    event.preventDefault()
    setOver(false)
    const entries = [...event.dataTransfer.items].filter((item) => item.kind === "file").map((item) => ({ file: item.getAsFile(), folder: item.webkitGetAsEntry?.()?.isDirectory }))
    const picked = entries.flatMap(({ file }) => (file ? [file] : []))
    add(picked, entries.flatMap(({ file, folder }) => (file && folder ? [file] : [])))
  }

  const done = files.filter((item) => item.status === "done")
  const failed = files.filter((item) => item.status === "failed")
  const again = failed.filter((item) => !item.refused)
  const full = !!maxFiles && files.length - failed.length >= maxFiles
  const limits = [types, maxSize && t.upTo(size(maxSize)), maxFiles && t.atMost(maxFiles)].filter(Boolean).join(", ")

  return (
    <div role="group" aria-labelledby={`${id}-label`} className={cn("w-full min-w-0 text-foreground", className)}>
      <p id={`${id}-label`} className="mb-2 text-sm leading-5 font-medium">{label}</p>
      <div
        onDragOver={(event) => { if (hasFiles(event)) { event.preventDefault(); setOver(true) } }}
        onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false) }}
        onDrop={drop}
        // The box is a large key. Files held over it press it down.
        className={cn(
          "mb-[5px] flex flex-col items-center rounded-xl border border-input bg-background px-4 py-6 text-center shadow-[0_5px_0_color-mix(in_oklab,var(--input)_55%,var(--background))] transition-[translate,box-shadow] duration-100 motion-reduce:transition-none",
          over && "translate-y-[3px] border-ring bg-accent shadow-[0_2px_0_color-mix(in_oklab,var(--input)_55%,var(--background))]"
        )}
      >
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
          <span className="text-sm leading-5 pointer-coarse:hidden">{over ? t.letGo : t.drop}</span>
          <Button ref={choose} variant="secondary" aria-describedby={limits ? `${id}-limits` : undefined} aria-disabled={full} className={cn(full && "opacity-50")} onClick={() => { if (!full) input.current?.click() }}>{t.choose}</Button>
        </div>
        {limits && <p id={`${id}-limits`} className="mt-3 text-sm leading-5 text-balance text-muted-foreground">{full ? t.full(maxFiles) : limits}</p>}
        <input
          ref={input}
          type="file"
          hidden
          multiple={maxFiles !== 1}
          accept={accept?.flatMap((end) => (end === ".jpg" ? [end, ".jpeg"] : end)).join(",")}
          // Emptied, so that the same file can be chosen again after a failure.
          onChange={(event) => { add([...(event.currentTarget.files ?? [])]); event.currentTarget.value = "" }}
        />
      </div>
      {files.length > 0 && (
        <ul className="mt-3 divide-y divide-border">
          {files.map((item) => (
            <Row key={item.id} item={item} t={t} size={size(item.file.size)} onRemove={() => remove(item.id)} onRetry={() => { document.getElementById(item.id)?.focus(); retry([item]) }} />
          ))}
        </ul>
      )}
      <div className={cn("flex min-h-8 items-center justify-between gap-3 text-sm leading-5", files.length > 1 ? "mt-2 border-t border-border pt-3" : "sr-only")}>
        <p role="status">{files.length > 0 && t.summary(done.length, files.length, failed.length)}</p>
        {again.length > 1 && <Button variant="secondary" size="sm" onClick={() => { choose.current?.focus(); retry(again) }}>{t.retryAll(again.length)}</Button>}
      </div>
      {name && done.map((item) => <input key={item.id} type="hidden" name={name} value={item.result ?? ""} />)}
    </div>
  )
}

function Row({ item, t, size, onRemove, onRetry }: { item: UploadFile; t: typeof english; size: string; onRemove: () => void; onRetry: () => void }) {
  const { file, status, progress, error } = item
  const end = file.name.match(/.\.[^.]{1,8}$/)?.[0].slice(1) ?? ""
  const busy = status === "waiting" || status === "uploading"
  const percent = Math.floor((progress ?? 0) * 100)
  const note =
    status === "failed" ? error :
    status === "done" ? t.done(size) :
    status === "waiting" ? t.waiting :
    progress === undefined ? t.uploading : progress === 1 ? t.finishing : t.progress(percent, size)
  return (
    <li id={item.id} tabIndex={-1} className="flex min-h-14 items-center gap-3 py-2 focus-visible:outline-2 focus-visible:outline-ring">
      {/* The key fills with the file, and goes down when the file is safe. */}
      <span
        {...(status === "uploading" && { role: "progressbar", "aria-label": file.name, "aria-valuenow": progress === undefined ? undefined : percent })}
        aria-hidden={status !== "uploading" || undefined}
        className={cn(
          "relative grid size-6 shrink-0 place-items-center overflow-hidden rounded-[5px] border text-sm leading-none font-bold transition-[translate,box-shadow] duration-150 motion-reduce:transition-none",
          status === "done"
            ? "border-[color-mix(in_oklab,var(--primary)_72%,black)] bg-primary text-primary-foreground shadow-[0_1px_0_color-mix(in_oklab,var(--primary)_72%,black)]"
            : "-translate-y-[3px] border-input bg-background shadow-[0_4px_0_color-mix(in_oklab,var(--input)_55%,var(--background))]",
          status === "failed" && "border-destructive text-destructive shadow-[0_4px_0_color-mix(in_oklab,var(--destructive)_60%,var(--background))]"
        )}
      >
        {status === "uploading" && <span className="absolute inset-0 origin-bottom bg-primary transition-transform duration-200 motion-reduce:transition-none" style={{ transform: `scaleY(${progress ?? 0})` }} />}
        {status === "done" && <Check className="size-4 stroke-[2.5] forced-colors:text-[CanvasText]" />}
        {status === "failed" && "!"}
      </span>
      {/* On a narrow screen the second try goes below, so the name keeps its room. */}
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2">
        <div className="min-w-0 flex-[1_1_10rem]">
          {/* The ending stays in view, because it tells similar names apart. */}
          <p dir="auto" title={file.name} className="flex w-fit max-w-full text-sm leading-5 font-medium">
            <span className="truncate">{end ? file.name.slice(0, -end.length) : file.name}</span><span className="shrink-0">{end}</span>
          </p>
          <p className={cn("text-sm leading-5 tabular-nums [overflow-wrap:anywhere]", status === "failed" ? "text-destructive" : "text-muted-foreground")}>{note}</p>
        </div>
        {status === "failed" && !item.refused && <Button variant="secondary" size="sm" onClick={onRetry}>{t.retry}</Button>}
      </div>
      <Button variant="ghost" size="icon-sm" className="pointer-coarse:size-11" aria-label={(busy ? t.cancel : t.remove)(file.name)} onClick={onRemove}><X aria-hidden /></Button>
    </li>
  )
}
