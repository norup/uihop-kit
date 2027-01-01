"use client"

import { useEffect, useId, useRef, useState, type ReactNode } from "react"

import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { cn } from "@/lib/utils"

const english = {
  country: "Country code",
  unreadable: "Enter the number with digits only",
  count: "A phone number has 4 to 15 digits, with the country code",
  notListed: "This country code is not in the list",
  /** A soft note. The number is still accepted, because lengths differ inside a country. */
  length: (country: string, usual: number, now: number) => `Usually ${usual} digits for ${country}. This one has ${now}.`,
}

export type PhoneCountry = {
  /** ISO code, such as "NO". */
  code: string
  name: string
  /** Digits after the plus, such as "47". */
  dial: string
  /** A number as people write it there, without the country code. It sets the spaces and the usual length. */
  example: string
  /** The digit that people add only for calls inside the country, such as "0". */
  trunk?: string
}

export type PhoneInputProps = {
  label: ReactNode
  countries: readonly PhoneCountry[]
  /** Country code to start with. The first in the list if you leave it out. */
  defaultCountry?: string
  /** International form, such as "+4740612345". */
  defaultValue?: string
  /** `null` means empty, or not usable yet. */
  onValueChange?: (value: string | null) => void
  name?: string
  hint?: ReactNode
  /** What is wrong and what to do next. */
  error?: ReactNode
  disabled?: boolean
  /** Replace any text, for example to translate it. */
  messages?: Partial<typeof english>
  className?: string
}

/** Arabic, Persian, Hindi and Bengali keyboards have their own digits. */
const latin = (text: string) => text.replace(/[٠-٩۰-۹०-९০-৯]/g, (digit) => String((digit.charCodeAt(0) & 15) - (digit < "\u0900" ? 0 : 6)))
const digitsOf = (text: string) => text.replace(/\D/g, "")

/** Reads a number in any style. A country code in the text wins over the chosen country. */
export function readPhone(text: string, chosen: PhoneCountry, countries: readonly PhoneCountry[]) {
  // "+44 (0)20" means: dial the zero only without +44.
  const s = latin(text.normalize("NFKC")).replace(/\p{Cf}/gu, "").trim().replace(/^tel:/i, "").replace(/(^(?:\+|00).*)\(0\)/, "$1")
  if (!s) return { country: chosen, national: "", value: null, problem: "" as const }
  if (!/^\+?[\d\s().\-–/]+$/.test(s)) return { country: chosen, national: "", value: null, problem: "unreadable" as const }
  let national = digitsOf(s)
  let country = chosen
  if (/^(\+|00)/.test(s)) {
    if (!s.startsWith("+")) national = national.slice(2)
    // Some countries share a code, so the chosen one goes first.
    const match = [chosen, ...countries].filter((c) => national.startsWith(c.dial)).sort((a, b) => b.dial.length - a.dial.length)[0]
    if (!match) return { country, national, value: null, problem: "notListed" as const }
    country = match
    national = national.slice(match.dial.length)
  }
  if (country.trunk && national.startsWith(country.trunk)) national = national.slice(country.trunk.length)
  // The shortest and longest that the international standard leaves room for.
  const fits = national.length >= 4 && country.dial.length + national.length <= 15
  return { country, national, value: fits ? `+${country.dial}${national}` : null, problem: fits ? ("" as const) : ("count" as const) }
}

/** Puts the spaces where the example has them. A number of another length keeps its digits together. */
function space(national: string, example: string) {
  if (digitsOf(example).length !== national.length) return national
  let at = 0
  return example.replace(/\d/g, () => national.charAt(at++))
}

/** A phone number with its country. It tidies what people paste, but cannot know if the number exists. */
export function PhoneInput({ label, countries, defaultCountry, defaultValue = "", onValueChange, name, hint, error, disabled, messages, className }: PhoneInputProps) {
  const t = { ...english, ...messages }
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const [start] = useState(() => {
    const read = readPhone(defaultValue, countries.find((c) => c.code === defaultCountry) ?? countries[0]!, countries)
    return { country: read.country, text: read.value ? space(read.national, read.country.example) : defaultValue }
  })
  const [chosen, setChosen] = useState(start.country)
  const [text, setText] = useState(start.text)
  const [focused, setFocused] = useState(false)
  const { country, national, value, problem } = readPhone(text, chosen, countries)
  const sent = useRef(value)

  function change(next: string, from = chosen, tidy = false) {
    const read = readPhone(next, from, countries)
    const clean = tidy && read.value
    setText(clean ? space(read.national, read.country.example) : next)
    setChosen(clean ? read.country : from)
    if (read.value === sent.current) return
    sent.current = read.value
    onValueChange?.(read.value)
  }
  const wrong = problem ? t[problem] : ""
  useEffect(() => root.current?.querySelector<HTMLInputElement>("input[type=tel]")?.setCustomValidity(wrong), [wrong])

  const usual = digitsOf(country.example).length
  const odd = !!value && national.length !== usual
  const bad = error || (!focused && wrong)
  const note = bad || (!focused && odd ? t.length(country.name, usual, national.length) : hint)

  return (
    <div ref={root} className={cn("min-w-0 text-foreground", className)}>
      <label htmlFor={id} className={cn("mb-2 block w-fit text-sm leading-5 font-medium", disabled && "opacity-60")}>{label}</label>
      {/* Phone numbers are read from left to right in every language. */}
      <div dir="ltr" className="flex flex-wrap gap-2">
        <Select
          aria-label={t.country}
          className="w-28 shrink-0 tabular-nums"
          disabled={disabled}
          options={countries.map((c) => ({ value: c.code, label: `${c.code} +${c.dial}`, description: c.name }))}
          value={country.code}
          onValueChange={(code) => {
            const next = countries.find((c) => c.code === code)
            if (next) change(value ? space(national, next.example) : text, next)
          }}
        />
        <Input
          id={id}
          type="tel"
          autoComplete="tel"
          className="w-auto flex-1 basis-36 tabular-nums"
          placeholder={country.example}
          disabled={disabled}
          aria-invalid={bad ? true : undefined}
          aria-describedby={`${id}-note`}
          value={text}
          // A paste and the browser's autofill arrive complete. Typed text waits until people leave.
          onChange={(event) => change(event.currentTarget.value, chosen, !focused || (event.nativeEvent as InputEvent).inputType === "insertFromPaste")}
          onFocus={() => setFocused(true)}
          onBlur={() => { setFocused(false); change(text, chosen, true) }}
        />
      </div>
      <div id={`${id}-note`} aria-live="polite" className={cn("text-sm leading-5", note && "mt-2", bad ? "text-destructive" : "text-muted-foreground")}>{note}</div>
      {name && <input type="hidden" name={name} value={value ?? ""} disabled={disabled} />}
    </div>
  )
}
