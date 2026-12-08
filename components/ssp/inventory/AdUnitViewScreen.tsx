'use client'

import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { CopyIcon } from '@/icons'

import { AdUnitDetails } from './AdUnitDetails'
import { AdUnitEditorShell } from './AdUnitEditorShell'
import { DisplayAdPreview } from './DisplayAdPreview'
import { InArticlePreview } from './InArticlePreview'
import { type AdUnitView, OPTIMIZED_STYLE } from './types'

interface AdUnitViewScreenProps {
  unit: AdUnitView
}

/** Read-only "View" page for an existing ad unit: how it looks, and its size and style. */
export function AdUnitViewScreen({ unit }: AdUnitViewScreenProps): React.JSX.Element {
  const fixed = unit.width !== null && unit.height !== null
  const preview =
    unit.format === 'IN_ARTICLE' ? (
      <InArticlePreview look={unit.style ?? OPTIMIZED_STYLE} />
    ) : (
      <DisplayAdPreview
        showSize
        size={{
          mode: fixed ? 'custom' : 'responsive',
          width: String(unit.width ?? ''),
          height: String(unit.height ?? ''),
        }}
      />
    )
  return (
    <AdUnitEditorShell
      title={unit.format === 'IN_ARTICLE' ? 'In-article ad unit' : 'Display ad unit'}
      preview={preview}
      panel={<AdUnitDetails unit={unit} />}
      footer={
        <>
          <Button asChild variant="ghost" className="h-9 px-4 text-xs">
            <Link href="/dashboard/ads?tab=units">Close</Link>
          </Button>
          <Button asChild className="h-9 gap-1.5 px-5 text-xs">
            <Link href={`/dashboard/ads/units/${unit.id}/code`}>
              <CopyIcon className="size-3.5" />
              Get code
            </Link>
          </Button>
        </>
      }
    />
  )
}
