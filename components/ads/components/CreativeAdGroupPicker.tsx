'use client'

import { toast } from 'sonner'

import { useSaveAndRefresh } from '@/hooks/useSaveAndRefresh'
import { setCreativeAdGroup } from '@/services/creatives'

import { AdGroupField, type AdGroupOption } from './AdGroupField'

interface CreativeAdGroupPickerProps {
  creativeId: string
  adGroupId: string | null
  adGroups: AdGroupOption[]
}

/** Moves an existing ad into an ad group of its campaign, or back to campaign-wide (audit #23). */
export function CreativeAdGroupPicker({
  creativeId,
  adGroupId,
  adGroups,
}: CreativeAdGroupPickerProps): React.JSX.Element {
  const { saving, error, save } = useSaveAndRefresh((next: string) =>
    setCreativeAdGroup(creativeId, next || null),
  )

  const change = async (next: string): Promise<void> => {
    if (next === (adGroupId ?? '')) return
    const name = adGroups.find(g => g.id === next)?.name
    if (await save(next)) toast.success(name ? `Moved to ${name}` : 'Now serves campaign-wide')
  }

  return (
    <div className="col-span-2 space-y-1">
      <AdGroupField
        value={adGroupId ?? ''}
        onChange={next => void change(next)}
        adGroups={adGroups}
        disabled={saving || adGroups.length === 0}
      />
      {error && (
        <p role="alert" className="text-[11px] text-[#B91C1C]">
          {error}
        </p>
      )}
    </div>
  )
}
