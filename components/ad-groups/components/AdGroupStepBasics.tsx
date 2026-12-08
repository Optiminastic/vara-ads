'use client'

import type { Campaign } from '@prisma/client'

import { TextField } from '@/components/campaigns/components/form-fields'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { AdGroupFormState } from '@/hooks/useAdGroupForm'

import { AdGroupAudiencePicker, type AudienceOption } from './AdGroupAudiencePicker'

interface Props {
  state: AdGroupFormState
  update: (patch: Partial<AdGroupFormState>) => void
  campaigns: Pick<Campaign, 'id' | 'name'>[]
  audiences: AudienceOption[]
  onCreateAudience: () => void
}

type StatusOption = { value: 'DRAFT' | 'ACTIVE'; label: string; desc: string }

const STATUS_OPTIONS: StatusOption[] = [
  { value: 'DRAFT', label: 'Save as draft', desc: 'Review before making it live' },
  { value: 'ACTIVE', label: 'Activate now', desc: 'Start serving immediately' },
]

function Section({
  title,
  desc,
  children,
}: {
  title: string
  desc?: string
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <div className="space-y-2 border-b border-[rgba(55,50,47,0.07)] pb-3 last:border-0 last:pb-0">
      <div>
        <h3 className="text-muted-foreground text-[10px] font-semibold tracking-widest uppercase">
          {title}
        </h3>
        {desc && <p className="text-muted-foreground/70 mt-0.5 text-[10px]">{desc}</p>}
      </div>
      {children}
    </div>
  )
}

interface CampaignSelectProps {
  state: AdGroupFormState
  update: (patch: Partial<AdGroupFormState>) => void
  campaigns: Pick<Campaign, 'id' | 'name'>[]
}

function CampaignSelect({ state, update, campaigns }: CampaignSelectProps): React.JSX.Element {
  return (
    <div className="col-span-2 space-y-1">
      <Label className="text-[10px] tracking-widest uppercase">Campaign</Label>
      <Select value={state.campaignId} onValueChange={v => update({ campaignId: v })}>
        <SelectTrigger className="h-8 text-xs">
          <SelectValue placeholder="Select a campaign…" />
        </SelectTrigger>
        <SelectContent>
          {campaigns.map(c => (
            <SelectItem key={c.id} value={c.id} className="text-xs">
              {c.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

interface StatusPickerProps {
  state: AdGroupFormState
  update: (patch: Partial<AdGroupFormState>) => void
}

function StatusPicker({ state, update }: StatusPickerProps): React.JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-2">
      {STATUS_OPTIONS.map(opt => {
        const active = state.status === opt.value
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => update({ status: opt.value })}
            className={`rounded-lg border p-2.5 text-left transition-all ${
              active
                ? 'border-[#37322F] bg-[#37322F] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(55,50,47,0.18)]'
                : 'border-[rgba(55,50,47,0.15)] bg-white hover:border-[rgba(55,50,47,0.25)] hover:bg-[#F7F4F1]'
            }`}
          >
            <div className={`text-xs font-semibold ${active ? 'text-white' : 'text-[#37322F]'}`}>
              {opt.label}
            </div>
            <div
              className={`mt-0.5 text-[10px] leading-tight ${active ? 'text-white/65' : 'text-muted-foreground'}`}
            >
              {opt.desc}
            </div>
          </button>
        )
      })}
    </div>
  )
}

export function AdGroupStepBasics({
  state,
  update,
  campaigns,
  audiences,
  onCreateAudience,
}: Props): React.JSX.Element {
  return (
    <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <CardContent className="space-y-3 p-4">
        <Section title="Identity" desc="Name this ad group and link it to a campaign.">
          <div className="grid grid-cols-2 gap-3">
            <CampaignSelect state={state} update={update} campaigns={campaigns} />
            <TextField
              label="Ad group name"
              value={state.name}
              onChange={v => update({ name: v })}
              placeholder="e.g. India / Mobile / Shoppers"
              required
              span={2}
            />
          </div>
        </Section>

        <Section title="Audience" desc="Who this ad group should reach.">
          <AdGroupAudiencePicker
            audiences={audiences}
            value={state.audienceId}
            onChange={audienceId => update({ audienceId })}
            onCreateNew={onCreateAudience}
          />
        </Section>

        <Section title="Status" desc="Drafts won't serve until activated.">
          <StatusPicker state={state} update={update} />
        </Section>
      </CardContent>
    </Card>
  )
}
