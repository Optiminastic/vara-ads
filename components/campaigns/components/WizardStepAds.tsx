'use client'

import type { CreativeFormat } from '@prisma/client'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { AdDraftForm, WizardState } from '@/hooks/useCampaignWizard'
import { BoxPlusIcon, CircleXmarkIcon, ImageSparkleIcon } from '@/icons'
import { FORMAT_LABELS } from '@/lib/creatives'

import { WizardAdPreview } from './WizardAdPreview'

export interface AdHandlers {
  addAd: () => void
  removeAd: (id: string) => void
  updateAd: (id: string, patch: Partial<Omit<AdDraftForm, 'id'>>) => void
}

interface Props {
  state: WizardState
  handlers: AdHandlers
}

const FORMATS = Object.entries(FORMAT_LABELS) as [CreativeFormat, string][]

interface FieldsProps {
  ad: AdDraftForm
  onUpdate: (patch: Partial<Omit<AdDraftForm, 'id'>>) => void
}

function NameFormatFields({ ad, onUpdate }: FieldsProps): React.JSX.Element {
  return (
    <>
      <div className="space-y-1">
        <Label className="text-[10px] tracking-widest uppercase">Ad name</Label>
        <Input
          value={ad.name}
          onChange={e => onUpdate({ name: e.target.value })}
          placeholder="Ad 1"
          className="h-8 text-xs"
        />
      </div>
      <div className="space-y-1">
        <Label className="text-[10px] tracking-widest uppercase">Format</Label>
        <Select value={ad.format} onValueChange={v => onUpdate({ format: v as CreativeFormat })}>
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
    </>
  )
}

function UrlFields({ ad, onUpdate }: FieldsProps): React.JSX.Element {
  return (
    <>
      <div className="col-span-2 space-y-1">
        <Label className="text-[10px] tracking-widest uppercase">Click URL</Label>
        <Input
          type="url"
          value={ad.clickUrl}
          onChange={e => onUpdate({ clickUrl: e.target.value })}
          placeholder="https://your-project.io/mint"
          className="h-8 text-xs"
        />
      </div>
      <div className="col-span-2 space-y-1">
        <Label className="text-[10px] tracking-widest uppercase">Creative asset URL</Label>
        <Input
          type="url"
          value={ad.assetUrl}
          onChange={e => onUpdate({ assetUrl: e.target.value })}
          placeholder="https://cdn.your-project.io/banner.png"
          className="h-8 text-xs"
        />
        <p className="text-muted-foreground text-[10px]">
          Direct link to your image or video file.
        </p>
      </div>
    </>
  )
}

interface CardProps {
  ad: AdDraftForm
  onUpdate: (patch: Partial<Omit<AdDraftForm, 'id'>>) => void
  onRemove: () => void
}

function AdCard({ ad, onUpdate, onRemove }: CardProps): React.JSX.Element {
  return (
    <div className="relative rounded-xl border border-[rgba(55,50,47,0.12)] bg-[#FFFFFF] p-4">
      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove ad"
        className="text-muted-foreground absolute top-3 right-3 z-10 flex size-5 items-center justify-center rounded-full bg-[rgba(55,50,47,0.08)] transition-colors hover:bg-[rgba(55,50,47,0.16)]"
      >
        <CircleXmarkIcon className="size-3" />
      </button>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_220px]">
        <div className="grid grid-cols-2 gap-3 self-start pr-6">
          <NameFormatFields ad={ad} onUpdate={onUpdate} />
          <UrlFields ad={ad} onUpdate={onUpdate} />
        </div>
        <WizardAdPreview ad={ad} />
      </div>
    </div>
  )
}

interface AdsHeaderProps {
  canAdd: boolean
  addAd: () => void
}

function AdsHeader({ canAdd, addAd }: AdsHeaderProps): React.JSX.Element {
  return (
    <div className="flex items-start justify-between">
      <div className="flex items-center gap-1.5">
        <span className="flex size-4 items-center justify-center rounded-md bg-[#FFE8F0] text-[#BE185D]">
          <ImageSparkleIcon className="size-2.5" />
        </span>
        <h3 className="text-muted-foreground text-[10px] font-semibold tracking-widest uppercase">
          Creatives · up to 3
        </h3>
      </div>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={!canAdd}
        onClick={addAd}
        className="h-7 shrink-0 gap-1 rounded-full border-[rgba(55,50,47,0.2)] px-3 text-[11px]"
      >
        <BoxPlusIcon className="size-3" /> Add ad
      </Button>
    </div>
  )
}

function EmptyAds(): React.JSX.Element {
  return (
    <div className="rounded-lg border border-dashed border-[rgba(55,50,47,0.18)] bg-white/50 py-6 text-center">
      <div className="mx-auto mb-2 flex size-8 items-center justify-center rounded-full bg-[#F0ECE6]">
        <ImageSparkleIcon className="text-muted-foreground size-3.5" />
      </div>
      <p className="text-xs font-medium text-[#37322F]">No ads yet</p>
      <p className="text-muted-foreground mt-0.5 text-[10px]">
        Add up to 3, or skip and add them later.
      </p>
    </div>
  )
}

export function WizardStepAds({ state, handlers }: Props): React.JSX.Element {
  const { addAd, removeAd, updateAd } = handlers
  const canAdd = state.ads.length < 3

  return (
    <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <CardContent className="space-y-3 p-4">
        <AdsHeader canAdd={canAdd} addAd={addAd} />

        {state.ads.length === 0 ? (
          <EmptyAds />
        ) : (
          <div className="space-y-3">
            {state.ads.map(ad => (
              <AdCard
                key={ad.id}
                ad={ad}
                onUpdate={patch => updateAd(ad.id, patch)}
                onRemove={() => removeAd(ad.id)}
              />
            ))}
            {!canAdd && (
              <p className="text-muted-foreground text-center text-[10px]">
                Maximum of 3 ads per campaign reached.
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
