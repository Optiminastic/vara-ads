'use client'

import type { Campaign, CreativeFormat } from '@prisma/client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FORMAT_LABELS } from '@/lib/creatives'

import type { AdFormState } from './useAdForm'

const FORMATS = Object.entries(FORMAT_LABELS) as [CreativeFormat, string][]

interface FieldProps {
  state: AdFormState
  update: (patch: Partial<AdFormState>) => void
}

interface AdFormFieldsProps extends FieldProps {
  campaigns: Pick<Campaign, 'id' | 'name'>[]
}

function CampaignField({ state, update, campaigns }: AdFormFieldsProps): React.JSX.Element {
  return (
    <div className="col-span-2 space-y-1">
      <Label className="text-[10px] tracking-widest uppercase">Campaign</Label>
      <Select value={state.campaignId} onValueChange={v => update({ campaignId: v })}>
        <SelectTrigger className="h-8 text-xs">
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

function FormatField({ state, update }: FieldProps): React.JSX.Element {
  return (
    <div className="space-y-1">
      <Label className="text-[10px] tracking-widest uppercase">Format</Label>
      <Select value={state.format} onValueChange={v => update({ format: v as CreativeFormat })}>
        <SelectTrigger className="h-8 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {FORMATS.map(([val, lbl]) => (
            <SelectItem key={val} value={val} className="text-xs">
              {lbl}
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
        <Label className="text-[10px] tracking-widest uppercase">Creative asset URL</Label>
        <Input
          type="url"
          value={state.assetUrl}
          onChange={e => update({ assetUrl: e.target.value })}
          placeholder="https://cdn.example.io/banner.png"
          className="h-8 text-xs"
        />
        <p className="text-muted-foreground text-[10px]">Direct link to image or video file.</p>
      </div>
      <div className="col-span-2 space-y-1">
        <Label className="text-[10px] tracking-widest uppercase">Click URL</Label>
        <Input
          type="url"
          value={state.clickUrl}
          onChange={e => update({ clickUrl: e.target.value })}
          placeholder="https://your-project.io"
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
      <div className="space-y-1">
        <Label className="text-[10px] tracking-widest uppercase">Creative name</Label>
        <Input
          value={state.name}
          onChange={e => update({ name: e.target.value })}
          placeholder="Hero banner"
          className="h-8 text-xs"
        />
      </div>
      <FormatField state={state} update={update} />
      <UrlFields state={state} update={update} />
    </div>
  )
}
