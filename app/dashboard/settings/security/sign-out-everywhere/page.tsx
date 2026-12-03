import { redirect } from "next/navigation"
import { getCachedSession } from "@/lib/session"
import { requireAdvertiser } from "@/lib/advertiser"
import { appStartUrl } from "@/lib/hosts"
import { appSessionCounts } from "@/lib/appSession"
import { isRecentLogin } from "@/lib/securityData"
import { PageHeading } from "@/components/dashboard/PageHeading"
import { SignOutEverywhere } from "@/components/settings/SignOutEverywhere"

const SELF = "/dashboard/settings/security/sign-out-everywhere"

interface PageProps {
  searchParams: Promise<{ error?: string }>
}

export default async function DspSignOutEverywherePage({ searchParams }: PageProps): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect("/dsp/sign-in")
  await requireAdvertiser(session.user.id)
  const sessions = await appSessionCounts(session.user.id)

  return (
    <div className="flex flex-col gap-3 p-3">
      <PageHeading title="Sign out" accent="everywhere" subtitle="End every Varaads session on every device." />
      <SignOutEverywhere
        sessions={sessions}
        recent={isRecentLogin(session.session.createdAt)}
        reauthHref={appStartUrl("dsp", SELF)}
        rateLimited={(await searchParams).error === "rate"}
      />
    </div>
  )
}
