'use client'

import { useRouter } from 'next/navigation'

import type { Campaign } from '@prisma/client'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { HourglassStartIcon, SquareWandSparkleIcon } from '@/icons'

import { AdFormFields } from './AdFormFields'
import { AdPreview } from './AdPreview'
import { useAdForm } from './useAdForm'

interface Props {
  campaigns: Pick<Campaign, 'id' | 'name'>[]
  defaultCampaignId?: string
}

interface FooterProps {
  loading: boolean
  submit: () => Promise<void>
}

function AdFormFooter({ loading, submit }: FooterProps): React.JSX.Element {
  const router = useRouter()
  return (
    <div className="flex items-center justify-between border-t border-[rgba(55,50,47,0.08)] pt-2.5">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-8 rounded-full px-4 text-xs"
        onClick={() => router.back()}
      >
        Cancel
      </Button>
      <Button
        size="sm"
        disabled={loading}
        className="h-8 gap-1.5 rounded-full bg-[#37322F] px-5 text-xs text-[#FAFAF8] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(55,50,47,0.18)] hover:bg-[#2A2520]"
        onClick={() => void submit()}
      >
        {loading ? (
          <HourglassStartIcon className="size-3" />
        ) : (
          <SquareWandSparkleIcon className="size-3" />
        )}
        Save creative
      </Button>
    </div>
  )
}

export function AdForm({ campaigns, defaultCampaignId = '' }: Props): React.JSX.Element {
  const { state, error, loading, update, submit } = useAdForm(defaultCampaignId)

  return (
    <div className="flex max-w-2xl flex-col gap-3">
      <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
        <CardContent className="grid grid-cols-1 gap-5 p-4 md:grid-cols-[1fr_220px]">
          <AdFormFields state={state} update={update} campaigns={campaigns} />
          <div className="space-y-1.5">
            <Label className="text-[10px] tracking-widest uppercase">Preview</Label>
            <AdPreview format={state.format} assetUrl={state.assetUrl} name={state.name} />
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      <AdFormFooter loading={loading} submit={submit} />
    </div>
  )
}
