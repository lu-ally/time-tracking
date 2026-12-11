import { NextRequest, NextResponse } from "next/server"
import { apiError, requireUser } from "../../../../lib/auth"
import { leaveSummaryForYear } from "../../../../lib/leaveSummary"

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser()
    const { searchParams } = new URL(request.url)
    const year = Number(searchParams.get("year"))
    if (!Number.isInteger(year)) {
      return NextResponse.json({ error: "Invalid year" }, { status: 400 })
    }

    const summary = await leaveSummaryForYear(user.id, year, user.holidayState)
    return NextResponse.json({ summary })
  } catch (error) {
    return apiError(error)
  }
}
