import type { Campaign, Creative } from '@prisma/client'

import { GearIcon } from '@/icons'
import { creativesLabel } from '@/lib/campaignLabels'
import { objectiveLabel } from '@/lib/campaignOptions'
import { CONVERSION_TRACKING_READY } from '@/lib/conversionTracking'
import { formatInr } from '@/lib/money'
import { plural } from '@/lib/plural'

import { Field, SectionCard, dateLabel } from './CampaignOverviewParts'

type ConfigCampaign = Campaign & { creatives: Creative[] }

interface ConfigProps {
  campaign: ConfigCampaign
}

function BiddingFields({ campaign }: ConfigProps): React.JSX.Element {
  return (
    <>
      <Field label="Objective" value={objectiveLabel(campaign.objective)} />
      <Field label="Pricing" value={campaign.pricingModel} />
      <Field
        label="Bid strategy"
        value={campaign.bidStrategy.replace(/_/g, ' ').toLowerCase()}
        capitalize
      />
      <Field label="Pacing" value={campaign.pacing.toLowerCase()} capitalize />
      <Field label="Budget" value={formatInr(Number(campaign.budgetMicros))} />
      <Field
        label="Daily cap"
        value={campaign.dailyCapMicros ? formatInr(Number(campaign.dailyCapMicros)) : '—'}
      />
      <Field
        label={`Bid (${campaign.pricingModel})`}
        value={formatInr(Number(campaign.bidMicros))}
      />
    </>
  )
}

function DeliveryFields({ campaign }: ConfigProps): React.JSX.Element {
  return (
    <>
      <Field
        label="Frequency cap"
        value={
          campaign.frequencyCapPerUser
            ? `${campaign.frequencyCapPerUser}/${campaign.frequencyCapHours ?? 24}h per user`
            : '—'
        }
      />
      {CONVERSION_TRACKING_READY && (
        <Field
          label="Attribution window"
          value={campaign.conversionWindowDays ? plural(campaign.conversionWindowDays, 'day') : '—'}
        />
      )}
      <Field label="Creatives" value={creativesLabel(campaign.creatives.length, campaign.status)} />
      <Field label="Created" value={dateLabel(campaign.createdAt)} />
      <Field
        label="Brand safety"
        value={
          campaign.brandSafetyKeywords.length
            ? plural(campaign.brandSafetyKeywords.length, 'keyword')
            : '—'
        }
      />
    </>
  )
}

/** The Configuration card on the campaign overview tab. */
export function CampaignOverviewConfig({ campaign }: ConfigProps): React.JSX.Element {
  return (
    <SectionCard icon={GearIcon} title="Configuration">
      <div className="grid grid-cols-2 gap-x-6 gap-y-3 lg:grid-cols-4">
        <BiddingFields campaign={campaign} />
        <DeliveryFields campaign={campaign} />
      </div>
      {campaign.description && (
        <div className="mt-4 border-t border-dashed border-[rgba(55,50,47,0.1)] pt-3">
          <div className="text-muted-foreground mb-1 text-[10px] tracking-widest uppercase">
            Description
          </div>
          <p className="text-xs leading-relaxed text-[#37322F]">{campaign.description}</p>
        </div>
      )}
    </SectionCard>
  )
}
