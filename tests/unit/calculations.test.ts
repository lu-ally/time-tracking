import { describe, expect, it } from "vitest"
import { workMinutes, leaveDaysUsed } from "../../lib/calculations"
import { hamburgHolidays } from "../../lib/holidays"

describe("calculations", () => {
  it("calculates work minutes", () => {
    expect(workMinutes({ startMinutes: 540, endMinutes: 1020, breakMinutes: 30 })).toBe(450)
  })

  it("calculates leave days excluding holidays", () => {
    const holidays = hamburgHolidays(2026)
    const days = leaveDaysUsed("2026-05-01", "2026-05-02", false, false, holidays)
    expect(days).toBe(0)
  })

  it("counts only the days of a cross-year leave that fall into the given year", () => {
    const holidays = [...hamburgHolidays(2026), ...hamburgHolidays(2027)]
    expect(leaveDaysUsed("2026-12-21", "2027-01-01", false, false, holidays, 2026)).toBe(7)
    expect(leaveDaysUsed("2026-12-21", "2027-01-01", false, false, holidays, 2027)).toBe(0)
    expect(leaveDaysUsed("2026-12-30", "2027-01-04", false, true, holidays, 2027)).toBe(0.5)
  })

  it("counts Berlin weekdays regardless of the server time zone", () => {
    // Mo 02.03. – Fr 06.03.2026; on a UTC server Berlin midnight is still the previous day.
    expect(leaveDaysUsed("2026-03-02", "2026-03-06", false, false, [])).toBe(5)
  })
})
