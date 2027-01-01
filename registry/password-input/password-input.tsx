"use client"

import { Eye, EyeOff } from "lucide-react"
import { useId, useState } from "react"
import { Input, type InputProps } from "@/components/ui/input"

export type PasswordInputProps = Omit<InputProps, "type" | "end" | "autoComplete"> & {
  autoComplete: "current-password" | "new-password"
  /** A local estimate supplied by the parent. Never send the value to a strength service. */
  strength?: { level: 1 | 2 | 3 | 4; label: string }
}

export function PasswordInput({ strength, autoComplete, disabled, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false)
  const id = useId()
  const meter = autoComplete === "new-password" && strength
  const Icon = visible ? EyeOff : Eye
  return (
    <div className="min-w-0" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setVisible(false)
    }}>
      <Input autoCapitalize="none" spellCheck={false} {...props} disabled={disabled} autoComplete={autoComplete}
        aria-describedby={[props["aria-describedby"], meter && id].filter(Boolean).join(" ") || undefined}
        type={visible && !disabled ? "text" : "password"}
        end={<button type="button" disabled={disabled} aria-label={visible ? "Hide password" : "Show password"}
          onMouseDown={event => event.preventDefault()} onClick={() => setVisible(v => !v)}
          className="-me-2 grid size-9 place-items-center rounded-md outline-none focus-visible:outline-hidden hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
          <Icon aria-hidden />
        </button>} />
      {meter && <div id={id} role="status" className="mt-2 flex items-center gap-3 text-sm text-muted-foreground">
        <span aria-hidden className="flex w-20 shrink-0 gap-1">{[1, 2, 3, 4].map(n =>
          <span key={n} className={n <= meter.level ? "h-1.5 flex-1 rounded-sm bg-foreground" : "h-1.5 flex-1 rounded-sm bg-border"} />)}
        </span>
        {meter.label}
      </div>}
    </div>
  )
}
