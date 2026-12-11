import { leaveDaysUsed } from "./calculations"
import { prisma } from "./db"
import { getHolidaysForYear } from "./holidaysRepo"

async function usedDaysInYear(userId: string, year: number, holidayState: string) {
  const [entries, holidays] = await Promise.all([
    prisma.leaveEntry.findMany({
      where: { userId, startDate: { lte: `${year}-12-31` }, endDate: { gte: `${year}-01-01` } }
    }),
    getHolidaysForYear(year, holidayState)
  ])
  return entries.reduce((sum, entry) => {
    return (
      sum +
      leaveDaysUsed(entry.startDate, entry.endDate, entry.halfDayStart, entry.halfDayEnd, holidays, year)
    )
  }, 0)
}

export async function leaveSummaryForYear(userId: string, year: number, holidayState: string) {
  const previousYear = year - 1
  const [allowanceRecord, previousAllowanceRecord, used, previousYearUsed] = await Promise.all([
    prisma.leaveAllowance.findUnique({ where: { userId_year: { userId, year } } }),
    prisma.leaveAllowance.findUnique({ where: { userId_year: { userId, year: previousYear } } }),
    usedDaysInYear(userId, year, holidayState),
    usedDaysInYear(userId, previousYear, holidayState)
  ])

  // Auto carry-over: remaining days from previous year become part of this year's entitlement.
  const previousYearCarryOver = previousAllowanceRecord
    ? Math.max(
        previousAllowanceRecord.annualDays +
          previousAllowanceRecord.carryOverDays +
          previousAllowanceRecord.adjustedDays -
          previousYearUsed,
        0
      )
    : 0

  const allowance = allowanceRecord
    ? allowanceRecord.annualDays + allowanceRecord.carryOverDays + allowanceRecord.adjustedDays
    : 30 + previousYearCarryOver

  return { year, allowance, used }
}
