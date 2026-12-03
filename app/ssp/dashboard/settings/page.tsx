import { redirect } from "next/navigation"
import { getCachedSession } from "@/lib/session"
import { requirePublisher } from "@/lib/publisher"
import { loadSecurityData } from "@/lib/securityData"
import { PageHeading } from "@/components/dashboard/PageHeading"
import { SecurityOverview } from "@/components/settings/SecurityOverview"

// ssp.varaads.com/dashboard/settings: access & security for the publisher app.
export default async function SspSettingsPage(): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect("/ssp/sign-in")
  await requirePublisher(session.user.id)
  const data = await loadSecurityData(session.user.id)

  return (
    <div className="flex flex-col gap-3 p-6">
      <PageHeading title="Access &" accent="security" subtitle="How your Varaads login is protected." />
      <SecurityOverview
        email={session.user.email}
        data={data}
        signOutEverywhereHref="/dashboard/settings/sign-out-everywhere"
      />
    </div>
  )
}
