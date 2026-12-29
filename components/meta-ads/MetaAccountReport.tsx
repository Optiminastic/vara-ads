import { syncedLabel } from '@/components/google-ads/format'
import { SettingsCard } from '@/components/settings/SettingsCard'
import { NavChannelPerformanceIcon } from '@/icons'
import { metaRangeLabel } from '@/lib/metaDateRange'

import { MetaAdSetsTable } from './MetaAdSetsTable'
import { MetaAdsTable } from './MetaAdsTable'
import { MetaCampaignsTable } from './MetaCampaignsTable'
import type { MetaReportAccount, MetaTab } from './reportTypes'

interface Props {
  account: MetaReportAccount
  tab: MetaTab
}

const TABLES = { campaigns: MetaCampaignsTable, adsets: MetaAdSetsTable, ads: MetaAdsTable }

function noteText(a: MetaReportAccount): string | null {
  if (!a.hasDaily) {
    return 'Results by date appear after the next import. Use Import now under Manage connection, or wait for the automatic refresh.'
  }
  return a.range.clamped ? 'Daily results go back 90 days, so the range was shortened.' : null
}

function Note({ account }: { account: MetaReportAccount }): React.JSX.Element | null {
  const text = noteText(account)
  return text ? <p className="text-muted-foreground px-3 pt-2 text-[11px]">{text}</p> : null
}

/** One ad account's campaigns, ad sets or ads, with results over the chosen days. */
export function MetaAccountReport({ account: a, tab }: Props): React.JSX.Element {
  const Table = TABLES[tab]
  return (
    <SettingsCard
      title={`${a.name} · act_${a.accountId}`}
      icon={<NavChannelPerformanceIcon className="text-muted-foreground size-3.5" aria-hidden />}
      action={
        <span className="text-muted-foreground text-[11px]">
          {metaRangeLabel(a.range)} · {syncedLabel(a.lastSyncedAt)}
        </span>
      }
    >
      <Note account={a} />
      <Table account={a} />
    </SettingsCard>
  )
}
