"use client"

import { useEffect, useRef, useState } from "react"
import { Check, Copy } from "lucide-react"

import { Button, type ButtonProps } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

const english = {
  copied: "Copied",
  refused: "Your browser did not allow copying",
  /** Under the title, above the selected text. */
  byHand: "The text is selected. Copy it from here.",
}

export type CopyButtonProps = Omit<ButtonProps, "value" | "children" | "onClick" | "pending"> & {
  /** The exact text that is copied. */
  value: string
  /** Say what is copied when several of these are near each other: "Copy IBAN". */
  label?: string
  /** Shows only the icon. The label is still read aloud. */
  iconOnly?: boolean
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
}

/** Copies, and says so on the button. When the browser refuses, it opens the text, already selected. */
export function CopyButton({ value, label = "Copy", iconOnly, messages, variant, size, className, ...props }: CopyButtonProps) {
  const t = { ...english, ...messages }
  const [copied, setCopied] = useState(false)
  const [refused, setRefused] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const text = useRef<HTMLTextAreaElement>(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  function done() {
    setCopied(true)
    setRefused(false)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 2000)
  }
  async function copy() {
    try {
      // Missing on pages without https, and refused in some frames and company browsers.
      await navigator.clipboard.writeText(value)
      done()
    } catch {
      setCopied(false)
      setRefused(true)
    }
  }

  // Both faces lie on each other, so the button does not change its width.
  const face = (shown: boolean) => cn("col-start-1 row-start-1 inline-flex items-center justify-center gap-2", !shown && "invisible")
  const word = iconOnly ? "sr-only" : undefined
  return (
    <>
      <Popover open={refused} onOpenChange={(open) => { if (!open) setRefused(false) }}>
        <PopoverTrigger
          render={
            <Button
              {...props}
              variant={variant ?? (iconOnly ? "ghost" : "secondary")}
              size={size ?? (iconOnly ? "icon-sm" : "sm")}
              className={cn(iconOnly && "pointer-coarse:size-10", className)}
            />
          }
          onClick={copy}
          aria-haspopup={undefined}
          aria-expanded={undefined}
        >
          <span className="grid">
            <span className={face(!copied)}><Copy aria-hidden /><span className={word}>{label}</span></span>
            <span className={face(copied)}><Check aria-hidden /><span className={word}>{t.copied}</span></span>
          </span>
        </PopoverTrigger>
        <PopoverContent title={t.refused} description={t.byHand} initialFocus={text}>
          <textarea
            ref={text}
            readOnly
            value={value}
            dir="auto"
            rows={Math.min(6, Math.max(2, value.split("\n").length))}
            aria-label={label}
            onFocus={(event) => event.currentTarget.select()}
            // Copying by hand counts too.
            onCopy={() => setTimeout(done)}
            className="block w-full resize-none rounded-lg border border-input bg-background px-3 py-2 font-mono text-base leading-6 text-foreground outline-none selection:bg-primary selection:text-primary-foreground focus:border-ring focus:ring-1 focus:ring-ring sm:pointer-fine:text-[0.8125rem] sm:leading-5"
          />
        </PopoverContent>
      </Popover>
      <span role="status" className="sr-only">{copied ? t.copied : ""}</span>
    </>
  )
}
