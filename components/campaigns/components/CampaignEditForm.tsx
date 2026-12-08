'use client'

import { CreativePickerSection } from '@/components/creatives/CreativePickerSection'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { CircleCheckIcon, HourglassStartIcon } from '@/icons'

import { CampaignEditFields } from './CampaignEditFields'
import { CampaignEditSection } from './CampaignEditSection'
import type { EditableCampaign } from './campaignEditFormState'
import { useCampaignEditForm } from './useCampaignEditForm'

export type { EditableCampaign } from './campaignEditFormState'

interface Props {
  campaign: EditableCampaign
  reservedMicros: number
  /** Creatives made in this campaign (always included). */
  ownCreativeIds: string[]
  /** Creatives reused from other campaigns. */
  linkedCreativeIds: string[]
}

interface FormActionsProps {
  campaignId: string
  saving: boolean
}

function FormActions({ campaignId, saving }: FormActionsProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-end gap-2">
      <Button
        asChild
        variant="ghost"
        size="sm"
        className="h-8 rounded-full px-4 text-xs"
        type="button"
      >
        <a href={`/dashboard/campaigns/${campaignId}`}>Cancel</a>
      </Button>
      <Button
        type="submit"
        size="sm"
        disabled={saving}
        className="h-8 gap-1 rounded-full bg-[#37322F] px-4 text-xs text-[#FAFAF8] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(55,50,47,0.18)] hover:bg-[#2A2520]"
      >
        {saving ? (
          <HourglassStartIcon className="size-3" />
        ) : (
          <CircleCheckIcon className="size-3" />
        )}
        {saving ? 'Saving…' : 'Save changes'}
      </Button>
    </div>
  )
}

export function CampaignEditForm({
  campaign,
  reservedMicros,
  ownCreativeIds,
  linkedCreativeIds,
}: Props): React.JSX.Element {
  const { form, creativeIds, setCreativeIds, saving, patch, onSubmit } = useCampaignEditForm(
    campaign,
    linkedCreativeIds,
  )

  return (
    <form onSubmit={e => void onSubmit(e)} className="flex flex-col gap-3">
      <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
        <CardContent className="space-y-3 p-4 sm:p-5">
          <CampaignEditFields form={form} patch={patch} reservedMicros={reservedMicros} />
        </CardContent>
      </Card>

      <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
        <CardContent className="p-4 sm:p-5">
          <CampaignEditSection title="Creatives">
            <CreativePickerSection
              value={creativeIds}
              onChange={setCreativeIds}
              lockedIds={ownCreativeIds}
              disabled={saving}
            />
          </CampaignEditSection>
        </CardContent>
      </Card>

      <FormActions campaignId={campaign.id} saving={saving} />
    </form>
  )
}
