"use client"

import { Check, Pipette } from "lucide-react"
import { useId, useState, type ComponentProps, type ReactNode } from "react"

import { cn } from "@/lib/utils"

const paints = [
  { label: "Marigold", value: "#FFC629" },
  { label: "Coral", value: "#FF755D" },
  { label: "Iris", value: "#B8A3FF" },
  { label: "Cobalt", value: "#2347D9" },
  { label: "Mint", value: "#53D9AC" },
]

/** Returns a safe CSS colour and the more legible of black and white for normal text. */
export function colorInfo(raw: string) {
  const digits = raw.trim().replace(/^#/, "")
  if (!/^(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(digits)) return null
  const hex = "#" + (digits.length === 3 ? digits.replace(/./g, "$&$&") : digits).toUpperCase()
  function channel(start: number) {
    const n = parseInt(hex.slice(start, start + 2), 16) / 255
    return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4
  }
  const light = 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)
  const black = (light + 0.05) / 0.05
  const white = 1.05 / (light + 0.05)
  return { hex, ink: black >= white ? "#000000" : "#FFFFFF", ratio: Math.max(black, white) }
}

export type ColorInputProps = Omit<ComponentProps<"fieldset">, "value" | "defaultValue" | "onChange" | "children"> & {
  label: ReactNode
  value?: string
  defaultValue?: string
  /** Includes unfinished edits. Use colorInfo before applying it to a style. */
  onValueChange?: (text: string) => void
  presets?: readonly { label: string; value: string }[]
}

export function ColorInput({
  label, name, value, defaultValue = "#FFC629", onValueChange, presets = paints, className, disabled, ...props
}: ColorInputProps) {
  const [local, setLocal] = useState(defaultValue)
  const [touched, setTouched] = useState(false)
  const id = useId()
  const text = value ?? local
  const color = colorInfo(text)
  const invalid = touched && !color
  const custom = color && !presets.some((p) => colorInfo(p.value)?.hex === color.hex)
  function change(next: string) {
    if (value === undefined) setLocal(next)
    setTouched(false)
    onValueChange?.(next)
  }

  const key = "relative grid min-h-11 min-w-[34px] flex-1 place-items-center rounded-lg border border-black/10 outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring motion-safe:transition-transform motion-safe:duration-100 enabled:active:translate-y-0.5"
  return (
    <fieldset {...props} disabled={disabled} className={cn("min-w-0 text-foreground disabled:opacity-60", className)}>
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {presets.map((p) => {
          const swatch = colorInfo(p.value)
          if (!swatch) return null
          const picked = swatch.hex === color?.hex
          return (
            <button
              key={p.label}
              type="button"
              title={p.label}
              aria-label={p.label}
              aria-pressed={picked}
              className={cn(key, "forced-color-adjust-none shadow-[inset_0_-3px_rgb(0_0_0/.16),inset_0_1px_rgb(255_255_255/.22)]")}
              style={{ backgroundColor: swatch.hex, color: swatch.ink }}
              onClick={() => change(swatch.hex)}
            >
              {picked && <Check aria-hidden className="size-5" strokeWidth={2.5} />}
            </button>
          )
        })}
        <label
          title="Choose a custom colour"
          className={cn(key, "overflow-hidden border-input bg-background has-focus-visible:outline-2 has-focus-visible:outline-ring", custom && "forced-color-adjust-none")}
          style={custom ? { backgroundColor: color.hex, color: color.ink } : undefined}
        >
          <Pipette aria-hidden className="size-4" strokeWidth={1.75} />
          <input
            type="color"
            aria-label="Choose a custom colour"
            className="absolute inset-0 size-full cursor-pointer opacity-0"
            value={color?.hex ?? "#000000"}
            onChange={(e) => change(e.target.value.toUpperCase())}
          />
        </label>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-2">
        <input
          aria-label="Hex colour"
          aria-invalid={invalid || undefined}
          aria-describedby={id + "-result"}
          className="h-11 w-[6.75rem] rounded-lg border border-input bg-background px-3 font-mono text-base outline-none focus:border-ring focus:ring-1 focus:ring-ring aria-invalid:border-destructive aria-invalid:ring-destructive sm:pointer-fine:text-sm"
          type="text"
          required
          autoComplete="off"
          spellCheck={false}
          pattern="\s*#?([a-fA-F0-9]{3}|[a-fA-F0-9]{6})\s*"
          value={text}
          onChange={(e) => change(e.target.value)}
          onInvalid={(e) => { e.preventDefault(); setTouched(true); e.currentTarget.focus() }}
          onBlur={() => {
            if (color && text !== color.hex) change(color.hex)
            else setTouched(true)
          }}
        />
        <div id={id + "-result"} role="status" className="flex min-w-0 flex-1 items-center gap-1.5 text-sm leading-5 text-muted-foreground">
          {color ? (
            <>
              <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-md border border-black/10 font-medium forced-color-adjust-none" style={{ backgroundColor: color.hex, color: color.ink }}>Aa</span>
              <span>{color.ink === "#000000" ? "Black" : "White"} text <span className="whitespace-nowrap tabular-nums">{color.ratio.toFixed(1)}:1</span></span>
            </>
          ) : invalid ? <span className="text-destructive">Use 3 or 6 hex digits, like #FC0.</span> : "Hex colour"}
        </div>
      </div>
      {name && color && <input type="hidden" name={name} value={color.hex} />}
    </fieldset>
  )
}
