import { cn } from "@/lib/utils"

export type RollingNumberProps = {
  value: number
  /** Such as { style: "currency", currency: "EUR" }. */
  format?: Intl.NumberFormatOptions
  locale?: string
  className?: string
}

/** A number that rolls to its new value like a counter. Takes its size and weight from the text around it. */
export function RollingNumber({ value, format, locale = "en", className }: RollingNumberProps) {
  const numbers = new Intl.NumberFormat(locale, format)
  const text = numbers.format(value)
  // Not every language writes 0 to 9 with the same signs.
  const plain = new Intl.NumberFormat(locale, { numberingSystem: numbers.resolvedOptions().numberingSystem })
  const digits = Array.from({ length: 10 }, (_, n) => plain.format(n))
  const signs = [...text]
  const first = signs.findIndex((sign) => digits.includes(sign))
  // A minus that is marked as left to right belongs to the digits.
  const mark = signs.indexOf("\u200e")
  const start = first < 0 ? signs.length : mark >= 0 && mark < first ? mark : first
  const end = Math.max(signs.findLastIndex((sign) => digits.includes(sign)) + 1, start)
  const before = signs.slice(0, start).join(""), after = signs.slice(end).join("")
  // The digits always run from left to right. Around them, Arabic and Hebrew put a currency or unit on the other side.
  const rtl = /[\u200f\u061c]|(?=\p{L})[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(before + after)
  return (
    <span className={cn("inline-block whitespace-nowrap tabular-nums", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden dir={rtl ? "rtl" : "ltr"} className="inline-flex select-none">
        {before && <span className="whitespace-pre">{before}</span>}
        <span dir="ltr" className="inline-flex">
          {signs.slice(start, end).map((sign, i) => {
            const digit = digits.indexOf(sign)
            // Counted from the end, so the ones stay the ones when 99 becomes 100.
            const key = end - start - i
            if (digit < 0) return <span key={`${key}${sign}`} className="whitespace-pre">{sign}</span>
            return (
              <span key={key} className="h-[1lh] overflow-hidden">
                <span style={{ translate: `0 ${digit * -10}%` }} className="flex flex-col transition-[translate] duration-500 ease-out motion-reduce:transition-none">
                  {digits.map((one) => <span key={one} className="h-[1lh] text-center">{one}</span>)}
                </span>
              </span>
            )
          })}
        </span>
        {after && <span className="whitespace-pre">{after}</span>}
      </span>
    </span>
  )
}
