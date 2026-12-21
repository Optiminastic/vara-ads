import { redirect } from 'next/navigation'
import { Suspense } from 'react'

import { AccountOverview } from '@/components/settings/AccountOverview'
import { ProfileCard } from '@/components/settings/ProfileCard'
import { SettingsTabs } from '@/components/settings/SettingsTabs'
import { WalletPanel } from '@/components/settings/WalletPanel'
import { WorkspaceCard } from '@/components/settings/WorkspaceCard'
import { WorkspaceIdTag } from '@/components/settings/WorkspaceIdTag'
import { requireAdvertiser } from '@/lib/advertiser'
import { getCachedSession } from '@/lib/session'
import { loadSettingsData } from '@/lib/settingsData'

function SettingsHeader({ workspaceId }: { workspaceId: string }): React.JSX.Element {
  return (
    <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[rgba(55,50,47,0.12)] pb-3 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
      <div>
        <h1 className="text-[22px] leading-none font-medium tracking-tight text-[#37322F]">
          Account{' '}
          <span className="font-instrument-serif text-[26px] font-normal italic">settings</span>
        </h1>
        <p className="text-muted-foreground mt-1.5 text-[11px]">
          Profile, this advertising account, and your shared ad wallet.
        </p>
      </div>
      <div className="flex min-w-0 items-center gap-1.5">
        <span className="text-muted-foreground text-[10px] tracking-widest uppercase">
          Workspace ID
        </span>
        <WorkspaceIdTag id={workspaceId} />
      </div>
    </div>
  )
}

export default async function SettingsPage(): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)
  const data = await loadSettingsData({ userId: session.user.id, advertiserId: advertiser.id })
  const { user } = session
  const profile = (
    <ProfileCard
      name={user.name || '—'}
      email={user.email || '—'}
      image={user.image ?? null}
      emailVerified={user.emailVerified ?? false}
      createdAt={user.createdAt}
      methods={data.methods}
    />
  )
  return (
    <div className="flex flex-col gap-3 p-3">
      <SettingsHeader workspaceId={advertiser.id} />
      <Suspense fallback={null}>
        <SettingsTabs
          overview={
            <AccountOverview
              totalCampaigns={data.totalCampaigns}
              activeCampaigns={data.activeCampaigns}
              spendMicros30d={data.spendMicros30d}
              profile={profile}
              workspace={<WorkspaceCard workspace={data.workspace} membership={data.membership} />}
            />
          }
          wallet={
            <WalletPanel wallet={data.wallet.wallet} transactions={data.wallet.transactions} />
          }
        />
      </Suspense>
    </div>
  )
}
