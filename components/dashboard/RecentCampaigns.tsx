import Link from 'next/link'

import type { Campaign } from '@prisma/client'

import { StatusBadge } from '@/components/campaigns/components/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { CircleOpenArrowRight } from '@/icons'
import { verticalLabel } from '@/lib/campaignOptions'
import { formatInr } from '@/lib/money'

interface RecentCampaignsProps {
  campaigns: Pick<Campaign, 'id' | 'name' | 'vertical' | 'budgetMicros' | 'status'>[]
}

function EmptyState(): React.JSX.Element {
  return (
    <div className="flex flex-col items-center gap-2 px-3 py-10 text-center">
      <p className="text-xs font-medium text-[#37322F]">No campaigns yet</p>
      <p className="text-muted-foreground max-w-xs text-[11px]">
        Pick an objective, set a budget and choose who sees your ads.
      </p>
      <Link
        href="/dashboard/campaigns/new"
        className="mt-1 text-xs font-medium text-[#37322F] underline underline-offset-2"
      >
        Create a campaign
      </Link>
    </div>
  )
}

type RecentCampaign = RecentCampaignsProps['campaigns'][number]

interface CampaignRowProps {
  campaign: RecentCampaign
}

function CampaignRow({ campaign }: CampaignRowProps): React.JSX.Element {
  return (
    <li>
      <Link
        href={`/dashboard/campaigns/${campaign.id}`}
        className="group flex items-center justify-between gap-3 px-3 py-2.5 transition-colors hover:bg-[#FAF8F5] focus-visible:bg-[#FAF8F5] focus-visible:outline-none"
      >
        <div className="min-w-0 flex-1">
          <span className="block truncate text-xs font-medium text-[#37322F] group-hover:underline">
            {campaign.name}
          </span>
          <div className="text-muted-foreground mt-1 flex items-center gap-1.5 text-[10px]">
            <Badge
              variant="outline"
              className="h-3.5 border-[rgba(55,50,47,0.16)] bg-white/60 px-1 text-[8px] tracking-widest uppercase"
            >
              {verticalLabel(campaign.vertical)}
            </Badge>
            <span>·</span>
            <span className="tabular-nums">
              {formatInr(Number(campaign.budgetMicros), { compact: true })} budget
            </span>
          </div>
        </div>
        <StatusBadge status={campaign.status} />
        <CircleOpenArrowRight className="text-muted-foreground size-3.5 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </li>
  )
}

/** The five most recently updated campaigns; each whole row opens the campaign. */
export function RecentCampaigns({ campaigns }: RecentCampaignsProps): React.JSX.Element {
  return (
    <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <div className="flex items-center justify-between border-b border-[rgba(55,50,47,0.12)] px-3 py-2">
        <div>
          <h2 className="text-xs font-semibold text-[#37322F]">Recent campaigns</h2>
          <p className="text-muted-foreground text-[10px]">Most recently updated</p>
        </div>
        <Link
          href="/dashboard/campaigns"
          className="flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium text-[#37322F] hover:bg-[#F0ECE6] max-md:min-h-11"
        >
          All campaigns <CircleOpenArrowRight className="size-2.5" />
        </Link>
      </div>
      <CardContent className="p-0">
        {campaigns.length === 0 ? (
          <EmptyState />
        ) : (
          <ul className="divide-y divide-[rgba(55,50,47,0.08)]">
            {campaigns.map(c => (
              <CampaignRow key={c.id} campaign={c} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
