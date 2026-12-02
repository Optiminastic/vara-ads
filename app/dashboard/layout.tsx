import { getCachedSession } from "@/lib/session"
import { redirect } from "next/navigation"
import { getOrCreateAdvertiser } from "@/lib/advertiser"
import { getOrCreateWallet } from "@/lib/wallet"
import { QueryProvider } from "@/components/query-provider"
import DashboardShell from "./dashboard-shell"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect("/dsp/sign-in")
  const advertiser = await getOrCreateAdvertiser(session.user.id, session.user.name)
  const wallet = await getOrCreateWallet(advertiser.id)
  return (
    <QueryProvider>
      <DashboardShell
        user={session.user}
        advertiser={advertiser}
        walletBalanceMicros={Number(wallet.balanceMicros)}
      >
        {children}
      </DashboardShell>
    </QueryProvider>
  )
}
