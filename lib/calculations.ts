import { addDays } from "date-fns"
import { formatInTimeZone } from "date-fns-tz"
import { Holiday, holidayReduction } from "./holidays"
import { BERLIN_TZ, berlinWeekday, parseBerlinDate } from "./time"

export function workMinutes(entry: {
  startMinutes: number
  endMinutes: number
  breakMinutes: number
}) {
  const total = entry.endMinutes - entry.startMinutes - entry.breakMinutes
  return Math.max(total, 0)
}

export function leaveDaysUsed(
  startDate: string,
  endDate: string,
  halfDayStart: boolean,
  halfDayEnd: boolean,
  holidays: Holiday[],
  year?: number
) {
  // With a year, only the days of a cross-year leave that fall into that year are counted.
  const yearPrefix = year === undefined ? null : `${year}-`
  const start = parseBerlinDate(startDate)
  const end = parseBerlinDate(endDate)
  let count = 0
  let day = start
  while (day <= end) {
    const dateString = formatInTimeZone(day, BERLIN_TZ, "yyyy-MM-dd")
    const weekday = berlinWeekday(day)
    const isWeekend = weekday === 0 || weekday === 6
    if (!isWeekend && (!yearPrefix || dateString.startsWith(yearPrefix))) {
      let increment = 1 - holidayReduction(dateString, holidays)
      if (dateString === startDate && halfDayStart) increment -= 0.5
      if (dateString === endDate && halfDayEnd) increment -= 0.5
      count += increment
    }
    day = addDays(day, 1)
  }
  return Math.max(count, 0)
}
