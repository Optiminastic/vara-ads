import { getCachedSession } from "@/lib/session"
import { redirect } from "next/navigation"
import { getOrCreateAdvertiser } from "@/lib/advertiser"
import { getOrCreateWallet } from "@/lib/wallet"
import DashboardShell from "./dashboard-shell"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect("/dsp/sign-in")
  const advertiser = await getOrCreateAdvertiser(session.user.id, session.user.name)
  if (!advertiser.onboardedAt) redirect("/onboarding")
  const wallet = await getOrCreateWallet(advertiser.id)
  return (
    <DashboardShell
      user={session.user}
      advertiser={advertiser}
      walletBalanceMicros={Number(wallet.balanceMicros)}
    >
      {children}
    </DashboardShell>
  )
}
