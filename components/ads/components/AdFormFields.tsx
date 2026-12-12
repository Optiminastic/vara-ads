'use client'

import type { Campaign } from '@prisma/client'

import { CreativeContentFields } from '@/components/creatives/CreativeContentFields'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { AdGroupField, type AdGroupOption } from './AdGroupField'
import type { AdFormState } from './useAdForm'

interface FieldProps {
  state: AdFormState
  update: (patch: Partial<AdFormState>) => void
}

export type AdFormCampaign = Pick<Campaign, 'id' | 'name'> & { adGroups: AdGroupOption[] }

interface AdFormFieldsProps extends FieldProps {
  campaigns: AdFormCampaign[]
}

function CampaignField({ state, update, campaigns }: AdFormFieldsProps): React.JSX.Element {
  return (
    <div className="col-span-2 space-y-1">
      <Label className="text-[10px] tracking-widest uppercase">Campaign</Label>
      <Select
        value={state.campaignId}
        // A different campaign has different ad groups, so start campaign-wide again.
        onValueChange={v => update({ campaignId: v, adGroupId: '' })}
      >
        <SelectTrigger className="h-8 w-full min-w-0 text-xs">
          <SelectValue placeholder="Select campaign…" />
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

function UrlFields({ state, update }: FieldProps): React.JSX.Element {
  return (
    <>
      <div className="col-span-2 space-y-1">
        <Label className="text-[10px] tracking-widest uppercase">Click URL</Label>
        <Input
          type="url"
          value={state.clickUrl}
          onChange={e => update({ clickUrl: e.target.value })}
          placeholder="https://your-site.com/offer"
          className="h-8 text-xs"
        />
      </div>
    </>
  )
}

/** The input grid of the new-creative form. */
export function AdFormFields({ state, update, campaigns }: AdFormFieldsProps): React.JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-3">
      <CampaignField state={state} update={update} campaigns={campaigns} />
      <AdGroupField
        value={state.adGroupId}
        onChange={adGroupId => update({ adGroupId })}
        adGroups={campaigns.find(c => c.id === state.campaignId)?.adGroups ?? []}
        disabled={!state.campaignId}
      />
      <div className="space-y-1">
        <Label className="text-[10px] tracking-widest uppercase">Creative name</Label>
        <Input
          value={state.name}
          onChange={e => update({ name: e.target.value })}
          placeholder="Hero banner"
          className="h-8 text-xs"
        />
      </div>
      <UrlFields state={state} update={update} />
      <CreativeContentFields draft={state} onChange={update} />
    </div>
  )
}
