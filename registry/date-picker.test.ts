import assert from "node:assert/strict"
import { test } from "node:test"

import { addDays, addMonths, currentDay, daysBetween, endOfMonth, firstWeekday, isDay, readDate, writeDay, type ReadDateOptions } from "./date-picker/date-reading.ts"

// A Wednesday.
const today = "2026-12-30"
const read = (text: string, more: Partial<ReadDateOptions> = {}) => readDate(text, { today, ...more }).days

test("common ways to type 3 January 2027 give the same day", () => {
  for (const text of ["3 jan", "jan 3", "3 January 2027", "January 3rd, 2027", "3jan27", "3 jan '27", "Sunday 3 January", "the 3rd of January", "03.01.27", "3.1.", "2027-01-03", "2027/1/3", "20270103", "2027-01-03T23:30:00Z", "  3   JAN.  2027 "])
    assert.deepEqual(read(text), ["2027-01-03"], text)
})

test("an unclear order returns both days, the usual one first", () => {
  assert.deepEqual(read("03/04", { locale: "en-IE" }), ["2027-04-03", "2027-03-04"])
  assert.deepEqual(read("03/04", { locale: "en-US" }), ["2027-03-04", "2027-04-03"])
  assert.deepEqual(read("03-04-2027", { locale: "en-GB" }), ["2027-04-03", "2027-03-04"])
  assert.deepEqual(read("030427", { locale: "en-GB" }), ["2027-04-03", "2027-03-04"])
})

test("it does not ask when there is only one answer", () => {
  assert.deepEqual(read("13/04"), ["2027-04-13"])
  assert.deepEqual(read("04/13", { locale: "en-GB" }), ["2027-04-13"])
  assert.deepEqual(read("04/04"), ["2027-04-04"])
  assert.deepEqual(read("03/04", { locale: "fr" }), ["2027-04-03"])
  assert.deepEqual(read("03/04", { order: "day-first" }), ["2027-04-03"])
  assert.deepEqual(read("03/04", { order: "month-first" }), ["2027-03-04"])
  assert.deepEqual(read("27/1/3", { locale: "ja" }), ["2027-01-03"])
  assert.deepEqual(read("1/3", { locale: "ja" }), ["2027-01-03"])
})

test("relative words", () => {
  const cases: Record<string, string> = { today: today, Tomorrow: "2026-12-31", yesterday: "2026-12-29", "in 3 days": "2027-01-02", "2 weeks ago": "2026-12-16", "in a week": "2027-01-06", "+10": "2027-01-09", "-1w": "2026-12-23", "next month": "2027-01-30", "last week": "2026-12-23", friday: "2027-01-01", fri: "2027-01-01", "last friday": "2026-12-25" }
  for (const [text, day] of Object.entries(cases)) assert.deepEqual(read(text), [day], text)
})

test("weekdays that people understand in two ways return both", () => {
  assert.deepEqual(read("next friday"), ["2027-01-01", "2027-01-08"])
  assert.deepEqual(read("wednesday"), ["2026-12-30", "2027-01-06"])
})

test("today and tomorrow work in the language of the reader, and words can be replaced", () => {
  assert.deepEqual(read("morgen", { locale: "de" }), ["2026-12-31"])
  assert.deepEqual(read("завтра", { locale: "ru" }), ["2026-12-31"])
  assert.deepEqual(read("aujourd'hui", { locale: "fr" }), [today])
  assert.deepEqual(read("in 2 wochen", { locale: "de", words: { week: ["woche", "wochen"] } }), ["2027-01-13"])
  assert.deepEqual(read("heute", { words: { today: ["heute"] } }), [today])
})

test("a missing year is the nearest one that is allowed", () => {
  assert.deepEqual(read("3 jan", { max: today }), ["2026-01-03"])
  assert.deepEqual(read("20 dec"), ["2026-12-20"])
  assert.deepEqual(read("20 dec", { min: today }), ["2027-12-20"])
  assert.deepEqual(read("29 feb"), ["2028-02-29"])
  assert.deepEqual(read("3 may 87"), ["1987-05-03"])
  assert.deepEqual(read("3 may 40"), ["2040-05-03"])
  assert.deepEqual(read("3 may 40", { max: today }), ["1940-05-03"])
  assert.deepEqual(read("10"), ["2027-01-10"])
  assert.deepEqual(read("15", { max: today }), ["2026-12-15"])
  // 3 January is a Saturday in 2026 and a Sunday in 2027.
  assert.deepEqual(read("saturday 3 jan"), ["2026-01-03"])
})

test("a day that does not exist says how long the month is", () => {
  assert.deepEqual(readDate("30 feb 2027", { today }), { days: [], short: { month: "2027-02-01", days: 28 } })
  assert.equal(readDate("30 feb", { today, min: today }).short?.month, "2027-02-01")
  assert.deepEqual(readDate("31/04/2027", { today }), { days: [], short: { month: "2027-04-01", days: 30 } })
  assert.equal(isDay("2027-02-29"), false)
})

test("things that are not a date are not guessed", () => {
  for (const text of ["", "hello", "3 foo", "jan", "jan 2027", "2027", "99", "13/13", "1/2/3/4", "3/4/202", "0/0", "3 jan 4 feb", "in", "next", "in 99999 days", "-", "32 jan", "+".repeat(80)])
    assert.deepEqual(read(text), [], text)
})

test("a month that is not finished yet can be two months", () => {
  assert.deepEqual(read("3 ju"), ["2027-06-03", "2026-07-03"])
  assert.deepEqual(read("3 se"), ["2026-09-03"])
  assert.deepEqual(read("3 sept 2027"), ["2027-09-03"])
})

test("every language can read what it writes, on every month", () => {
  const locales = ["en", "en-GB", "de", "fr", "fr-CA", "es", "pt-BR", "it", "nl", "sv", "da", "fi", "nb", "pl", "cs", "sk", "hu", "ro", "bg", "ru", "uk", "el", "tr", "lt", "lv", "et", "hr", "sl", "vi", "id", "ja", "ko", "zh", "zh-TW", "ar", "ar-EG", "he", "fa", "hi", "bn", "th", "ca"]
  const wrong: string[] = []
  for (const locale of locales)
    for (let month = 0; month < 12; month++)
      for (const width of ["short", "long"] as const) {
        const day = addDays(addMonths("2027-01-01", month), 2)
        const text = writeDay(day, locale, { day: "numeric", month: width, year: "numeric" })
        if (read(text, { locale }).join() !== day) wrong.push(`${locale}: ${text} -> ${read(text, { locale }).join()}`)
      }
  assert.deepEqual(wrong, [])
})

test("day arithmetic does not depend on a clock", () => {
  assert.equal(addDays("2027-03-27", 1), "2027-03-28")
  assert.equal(addMonths("2027-01-31", 1), "2027-02-28")
  assert.equal(addMonths("2027-01-31", -11), "2026-02-28")
  assert.equal(endOfMonth("2028-02-10"), "2028-02-29")
  assert.equal(daysBetween("2026-12-30", "2027-01-03"), 4)
  assert.ok(isDay(currentDay("Pacific/Auckland")))
  assert.equal(firstWeekday("en-US"), 0)
  assert.equal(firstWeekday("en-IE"), 1)
  assert.equal(firstWeekday("ar-EG"), 6)
})
