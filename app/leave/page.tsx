import { AppShell } from "../../components/AppShell"
import { LeaveClient } from "../../components/LeaveClient"
import { userOrRedirect } from "../../lib/guards"
import { getHolidaysForYear } from "../../lib/holidaysRepo"
import { leaveSummaryForYear } from "../../lib/leaveSummary"
import { berlinDateString } from "../../lib/time"

export default async function LeavePage({
  searchParams
}: {
  searchParams: Promise<{ date?: string }>
}) {
  const user = await userOrRedirect()
  const params = await searchParams
  const date = params.date ?? berlinDateString(new Date())
  const year = Number(date.split("-")[0])

  const [summary, holidays] = await Promise.all([
    leaveSummaryForYear(user.id, year, user.holidayState),
    getHolidaysForYear(year, user.holidayState)
  ])

  return (
    <AppShell title="Urlaubsplanung" currentUser={{ name: user.name, role: user.role }}>
      <LeaveClient
        initialDate={date}
        holidays={holidays}
        summary={summary}
        currentUserId={user.id}
      />
    </AppShell>
  )
}
