/** A calendar day, "2027-01-03". It has no time and no time zone, so it is the same day for everyone. */
export type Day = string

const DAY = 86_400_000
const toTime = (day: Day) => Date.parse(`${day}T00:00:00Z`)
const fromTime = (time: number): Day => new Date(time).toISOString().slice(0, 10)
const make = (year: number, month: number, day: number): Day => `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`

export const isDay = (text: unknown): text is Day => typeof text === "string" && /^[1-9]\d{3}-\d\d-\d\d$/.test(text) && !Number.isNaN(toTime(text)) && fromTime(toTime(text)) === text
export const addDays = (day: Day, count: number): Day => fromTime(toTime(day) + count * DAY)
/** 0 is Sunday. */
export const weekdayOf = (day: Day) => new Date(toTime(day)).getUTCDay()
/** From Monday to Tuesday is 1. */
export const daysBetween = (from: Day, to: Day) => Math.round((toTime(to) - toTime(from)) / DAY)
export const daysInMonth = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate()
/** 31 January plus one month is the last day of February. */
export function addMonths(day: Day, count: number): Day {
  const at = Number(day.slice(0, 4)) * 12 + Number(day.slice(5, 7)) - 1 + count
  const year = Math.floor(at / 12), month = (at % 12) + 1
  return make(year, month, Math.min(Number(day.slice(8)), daysInMonth(year, month)))
}
export const startOfMonth = (day: Day): Day => `${day.slice(0, 7)}-01`
export const endOfMonth = (day: Day): Day => addDays(addMonths(startOfMonth(day), 1), -1)

/** The day it is now, on the clock of this device or in a time zone such as "Europe/Dublin". */
export function currentDay(timeZone?: string): Day {
  const parts = new Intl.DateTimeFormat("en", { timeZone, calendar: "gregory", numberingSystem: "latn", year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date())
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value)
  return make(get("year"), get("month"), get("day"))
}

const formats = new Map<string, Intl.DateTimeFormat>()
function format(locale: string, options: Intl.DateTimeFormatOptions) {
  const key = locale + JSON.stringify(options)
  let found = formats.get(key)
  if (!found) formats.set(key, (found = new Intl.DateTimeFormat(locale, { ...options, calendar: "gregory", timeZone: "UTC" })))
  return found
}
/** Writes a day in any language. Without options: 3 Jan 2027. */
export const writeDay = (day: Day, locale = "en", options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) => format(locale, options).format(toTime(day))

/** 0 is Sunday. Knows the most common habits if the browser does not. */
export function firstWeekday(locale: string): number {
  const tag = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } }
  const known = tag.getWeekInfo?.() ?? tag.weekInfo
  if (known) return known.firstDay % 7
  const region = tag.maximize().region ?? ""
  return /^(US|CA|MX|BR|JP|KR|TW|HK|IN|IL|SA|ZA|PH|CO|PE|VE|TH)$/.test(region) ? 0 : /^(EG|AE|DZ|IQ|IR|JO|KW|QA)$/.test(region) ? 6 : 1
}

const english = {
  today: ["today", "now"],
  tomorrow: ["tomorrow", "tmrw", "tmr"],
  yesterday: ["yesterday"],
  this: ["this"],
  next: ["next"],
  last: ["last"],
  in: ["in"],
  ago: ["ago"],
  one: ["a", "an", "one"],
  day: ["day", "days", "d"],
  week: ["week", "weeks", "w"],
  month: ["month", "months"],
  /** Small words between the parts of a date. They are skipped. */
  skip: ["the", "of", "on"],
}
export type DateWords = typeof english

/** Which number comes first in 03/04. `ask` returns both days. */
export type DateOrder = "ask" | "day-first" | "month-first"

export type ReadDateOptions = {
  /** Decides the year of "3 jan" and the meaning of "tomorrow". */
  today: Day
  locale?: string
  min?: Day
  max?: Day
  /** By default it asks when people who use this language write both. */
  order?: DateOrder
  words?: Partial<DateWords>
}

export type DateReading = {
  /** Every day it can mean, the most likely first. Empty when it cannot be read. */
  days: Day[]
  /** Set for a day that does not exist, such as 30 February. */
  short?: { month: Day; days: number }
}

function clean(text: string) {
  return text.normalize("NFKC").replace(/\p{Cf}/gu, "").toLowerCase().replace(/ı/g, "i").replace(/[’‘´`]/g, "'")
    // Other digits, such as ٣ or ३. Every set starts at a multiple of ten after its zero.
    .replace(/[٠-٩۰-۹०-९০-৯]/g, (digit) => String((digit.charCodeAt(0) & 15) - (digit < "\u0900" ? 0 : 6)))
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC")
    .replace(/(?<=[\p{L}\p{M}])\./gu, " ").replace(/\s+/g, " ").trim()
}

type Names = { months: [string, number][]; weekdays: [string, number][]; skip: string[] }
const names = new Map<string, Names>()
function namesOf(locale: string): Names {
  const known = names.get(locale)
  if (known) return known
  const made: Names = { months: [], weekdays: [], skip: [] }
  const add = (list: [string, number][], text: string, value: number) => {
    const name = clean(text)
    if (!/^\d|^$/.test(name) && !list.some(([other]) => other === name)) list.push([name, value])
  }
  for (const width of ["long", "short"] as const) {
    for (let month = 1; month <= 12; month++) {
      const day = make(2027, month, 1)
      add(made.months, writeDay(day, locale, { month: width }), month)
      // In many languages the name changes beside a day: январь, 3 января.
      const parts = format(locale, { day: "numeric", month: width, year: "numeric" }).formatToParts(toTime(day))
      const at = parts.findIndex((part) => part.type === "month")
      add(made.months, parts[at]?.value ?? "", month)
      // Hebrew joins "in" to the name: 3 בינואר.
      const joined = /[\p{L}\p{M}]+$/u.exec(parts[at - 1]?.value ?? "")?.[0]
      if (joined) add(made.months, joined + (parts[at]?.value ?? ""), month)
      for (const part of parts) if (part.type === "literal" || part.type === "era") made.skip.push(...clean(part.value).split(/[^\p{L}\p{M}]+/u).filter(Boolean))
    }
    for (let i = 0; i < 7; i++) add(made.weekdays, writeDay(addDays("2027-01-03", i), locale, { weekday: width }), i)
  }
  made.months.sort((a, b) => b[0].length - a[0].length)
  names.set(locale, made)
  return made
}

const edge = "\\p{L}\\p{M}"
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
/** Finds a word or phrase that is not a part of a longer one. "3jan" is fine. */
const phrase = (text: string) => new RegExp(`(?<![${edge}])${escape(text)}(?![${edge}]${/\d$/.test(text) ? "|\\d" : ""})`, "u")

function find(list: [string, number][], word: string) {
  const exact = list.filter(([name]) => name === word)
  const found = exact.length ? exact : list.filter(([name]) => name.startsWith(word))
  return [...new Set(found.map(([, value]) => value))]
}

/**
 * Reads a typed or pasted date. Returns no days when it cannot be read, and two when it is unclear:
 * 03/04 is 3 April in Ireland and March 4 in the United States.
 */
export function readDate(text: string, { today, locale = "en", min, max, order, words }: ReadDateOptions): DateReading {
  const none: DateReading = { days: [] }
  const vocabulary = { ...english, ...words }
  const all = [namesOf(locale), namesOf("en")] as const
  let s = clean(text)
  if (!s || s.length > 60) return none
  if (isDay(s.slice(0, 10)) && /^.{10}(t[\d:.]+(z|[+-][\d:]+)?)?$/.test(s)) return { days: [s.slice(0, 10)] }

  const allowed = (day: Day) => isDay(day) && (!min || day >= min) && (!max || day <= max)
  const take = (list: readonly string[]) => list.some((word) => {
    const at = phrase(clean(word))
    if (!at.test(s)) return false
    s = s.replace(at, " ").replace(/\s+/g, " ").trim()
    return true
  })
  const weekday = (word: string) => {
    if (word.length < 2) return undefined
    for (const { weekdays } of all) {
      const found = find(weekdays, word)
      if (found.length === 1) return found[0]
    }
  }

  // Words: tomorrow, next friday, in 3 weeks.
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: "auto" })
  const near: [readonly string[], number][] = [[vocabulary.today, 0], [vocabulary.tomorrow, 1], [vocabulary.yesterday, -1]]
  for (const [list, days] of near) if (list.some((word) => clean(word) === s)) return { days: [addDays(today, days)] }
  // The browser knows heute, demain and послезавтра.
  for (const days of [0, 1, -1, 2, -2]) if (clean(relative.format(days, "day")) === s) return { days: [addDays(today, days)] }

  const whole = s
  const next = take(vocabulary.next), last = !next && take(vocabulary.last)
  if (!next && !last) take(vocabulary.this)
  const day = weekday(s)
  if (day !== undefined) {
    const ahead = (day - weekdayOf(today) + 7) % 7
    // "Friday" on a Friday, and "next Friday" on any day, mean two days to two people.
    if (last) return { days: [addDays(today, ahead - 7)] }
    return { days: next ? [addDays(today, ahead || 7), addDays(today, (ahead || 7) + 7)] : ahead ? [addDays(today, ahead)] : [today, addDays(today, 7)] }
  }
  const move = (count: number, unit: string) => {
    if (Math.abs(count) > 9999) return
    for (const [name, step] of [["day", 1], ["week", 7], ["month", 0]] as const)
      if (vocabulary[name].some((word) => clean(word) === unit)) return step ? addDays(today, count * step) : addMonths(today, count)
  }
  if (next || last) {
    const found = move(next ? 1 : -1, s)
    if (found) return { days: [found] }
  }
  s = whole
  const ahead = take(vocabulary.in), ago = !ahead && take(vocabulary.ago)
  const amount = /^([+-]?)(\d{1,4}|\D+?) ?(\D*)$/.exec(s)
  if (amount && (ahead || ago || amount[1])) {
    const [, sign, number = "", unit = ""] = amount
    // "a week" has no digits, so the first word is the number.
    const [first = "", ...rest] = s.split(" ")
    const count = /^\d/.test(number) ? Number(number) : vocabulary.one.some((word) => clean(word) === first) ? 1 : NaN
    const found = Number.isNaN(count) ? undefined : move(ago || sign === "-" ? -count : count, /^\d/.test(number) ? unit || clean(vocabulary.day[0] ?? "") : rest.join(" "))
    return found && isDay(found) ? { days: [found] } : none
  }
  s = whole

  // Years that were not written, or only half: the nearest day that is allowed here.
  let named: number | undefined
  let short: DateReading["short"]
  function build(year: string | undefined, month: number, date: number): Day | undefined {
    if (month < 1 || month > 12 || date < 1 || date > 31) return
    if (year !== undefined && year.length !== 2 && year.length !== 4) return
    const now = Number(today.slice(0, 4))
    const years = year === undefined ? [0, 1, -1, 2, -2, 3, -3, 4, -4].map((step) => now + step)
      : year.length === 2 ? [-1, 0, 1].map((step) => (Math.floor(now / 100) + step) * 100 + Number(year))
      : [Number(year)]
    const days = years.filter((y) => date <= daysInMonth(y, month)).map((y) => make(y, month, date)).filter(isDay)
    const far = (one: Day) => (allowed(one) ? 0 : 1e9) + (year === undefined && named !== undefined && weekdayOf(one) !== named ? 1e6 : 0) + Math.abs(daysBetween(today, one))
    const nearest = (list: Day[]) => list.sort((a, b) => far(a) - far(b))[0]
    if (days.length) return nearest(days)
    const first = nearest(years.map((y) => make(y, month, 1)).filter(isDay))
    if (first) short = { month: first, days: Number(endOfMonth(first).slice(8)) }
  }
  const answer = (...days: (Day | undefined)[]): DateReading => {
    const found = [...new Set(days.filter((one) => one !== undefined))]
    return found.length ? { days: found } : { days: [], short }
  }

  // 2027年1月3日
  const eastern = /^(?:(\d{2}|\d{4}) ?[年년] ?)?(\d{1,2}) ?[月월] ?(\d{1,2}) ?[日일号號]?\D*$/.exec(s.normalize("NFC"))
  if (eastern) return answer(build(eastern[1], Number(eastern[2]), Number(eastern[3])))

  // Months by name. "@1@" stands for January.
  const marks: number[][] = []
  const put = (value: number[]) => ` @${marks.push(value) - 1}@ `
  const later: string[] = []
  for (const { months } of all) {
    if (marks.length) break
    for (const [name, value] of months) {
      if (!phrase(name).test(s)) continue
      s = s.replace(phrase(name), put([value]))
      break
    }
  }
  s = s.replace(/(\d)(st|nd|rd|th|er|re|e|º|ª)(?![\p{L}\p{M}])/gu, "$1")
  const skip = new Set([...all.flatMap((one) => one.skip), ...vocabulary.skip.flatMap((word) => clean(word).split(" "))])
  s = s.replace(/(?:[\p{L}][\p{L}\p{M}]*)/gu, (word) => {
    if (skip.has(word)) return " "
    const found = weekday(word)
    if (found !== undefined && (marks.length || word.length > 2)) {
      named = found
      return " "
    }
    for (const { months } of all) {
      const near = word.length > 1 && !marks.length ? find(months, word) : []
      if (near.length === 1 || near.length === 2) return put(near)
    }
    later.push(word)
    return " "
  })
  if (later.length || marks.length > 1) return none

  const month = marks[0]
  if (month) {
    const numbers = s.replace(/@\d+@/, " ").replace(/['’,./\-–]/g, " ").trim().split(/\s+/)
    if (!numbers.every((n) => /^\d{1,4}$/.test(n)) || numbers.length > 2) return none
    const [a = "", b] = numbers
    const yearFirst = a.length > 2
    if (yearFirst && b === undefined) return none
    return answer(...month.map((m) => (yearFirst ? build(a, m, Number(b)) : build(b, m, Number(a)))))
  }

  // Only numbers.
  s = s.replace(/^[\s,.]+|[\s,.\-/]+$/g, "")
  const packed = /^(\d{8}|\d{6})$/.exec(s)
  if (packed) s = s.length === 6 ? s.replace(/(..)(..)(..)/, "$1 $2 $3") : /^(19|20)\d\d(0[1-9]|1[0-2])/.test(s) ? s.replace(/(....)(..)(..)/, "$1 $2 $3") : s.replace(/(..)(..)(....)/, "$1 $2 $3")
  const parts = /^(\d{1,4})(?:( ?[ ./\-–,] ?)(\d{1,2})(?: ?[ ./\-–,] ?(\d{1,4}))?)?$/.exec(s)
  if (!parts) return none
  const [, a = "", mark = "", b, c] = parts
  if (b === undefined) return a.length > 2 ? none : answer(thisDate(Number(a)))
  if (a.length > 2) return c === undefined || c.length > 2 ? none : answer(build(a, Number(b), Number(c)))

  const style = format(locale, { day: "numeric", month: "numeric", year: "numeric" }).formatToParts(0).map((part) => part.type).filter((type) => /^(day|month|year)$/.test(type)).join()
  const tag = new Intl.Locale(locale)
  // English is written in both ways, also in one team. A dot is only used with the day first.
  const mixed = tag.language === "en" || tag.region === "US" || tag.region === "CA"
  const yearStarts = style.startsWith("year") && !mixed
  if (c !== undefined && yearStarts && c.length < 3) return answer(build(a, Number(b), Number(c)))
  const dayFirst = build(c, Number(b), Number(a)), monthFirst = build(c, Number(a), Number(b))
  const native = yearStarts || style.startsWith("month") ? "month-first" : "day-first"
  const rule = mark.includes(".") && !yearStarts ? "day-first" : (order ?? (mixed ? "ask" : native))
  if (rule === "ask") return native === "month-first" ? answer(monthFirst, dayFirst) : answer(dayFirst, monthFirst)
  return rule === "day-first" ? answer(dayFirst ?? monthFirst) : answer(monthFirst ?? dayFirst)

  /** "15" alone: the nearest 15th that is allowed. */
  function thisDate(date: number) {
    if (date < 1 || date > 31) return
    const days = [0, 1, -1, 2, -2].map((step) => addMonths(startOfMonth(today), step)).filter((first) => date <= Number(endOfMonth(first).slice(8))).map((first) => addDays(first, date - 1))
    return days.sort((x, y) => Number(allowed(y)) - Number(allowed(x)) || Math.abs(daysBetween(today, x)) - Math.abs(daysBetween(today, y)))[0]
  }
}
