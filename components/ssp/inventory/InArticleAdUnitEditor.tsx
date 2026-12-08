'use client'

import Link from 'next/link'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { type CreateAdUnit, useCreateAdUnit } from '@/hooks/useCreateAdUnit'

import { AdUnitEditorShell } from './AdUnitEditorShell'
import { AdUnitNameField } from './AdUnitNameField'
import { CollapsibleSection } from './CollapsibleSection'
import { EditorError } from './EditorError'
import { InArticlePreview } from './InArticlePreview'
import { InArticleStyleFields } from './InArticleStyleFields'
import { type InArticleStyle, OPTIMIZED_STYLE } from './types'

interface InArticleEditorFooterProps {
  submitting: boolean
  disabled: boolean
  onSubmit: () => void
}

function InArticleEditorFooter({
  submitting,
  disabled,
  onSubmit,
}: InArticleEditorFooterProps): React.JSX.Element {
  return (
    <>
      <Button asChild variant="ghost" className="h-9 text-xs">
        <Link href="/dashboard/ads?tab=units">Cancel</Link>
      </Button>
      <Button onClick={onSubmit} disabled={disabled} className="h-9 px-5 text-xs">
        {submitting ? 'Saving…' : 'Save and get code'}
      </Button>
    </>
  )
}

interface InArticleDraft {
  create: CreateAdUnit
  name: string
  look: InArticleStyle
  optimized: boolean
  onName: (v: string) => void
  onLook: (p: Partial<InArticleStyle>) => void
  onOptimized: (on: boolean) => void
  submit: () => void
}

function useInArticleDraft(): InArticleDraft {
  const create = useCreateAdUnit()
  const [name, setName] = useState('')
  const [optimized, setOptimized] = useState(true)
  const [look, setLook] = useState<InArticleStyle>(OPTIMIZED_STYLE)
  const changed =
    <T,>(fn: (v: T) => void) =>
    (v: T): void => {
      fn(v)
      create.clearError()
    }
  const onLook = changed((p: Partial<InArticleStyle>) => {
    setLook(l => ({ ...l, ...p }))
    setOptimized(false)
  })
  const onOptimized = changed((on: boolean) => {
    setOptimized(on)
    if (on) setLook(OPTIMIZED_STYLE)
  })

  const submit = (): void => {
    void create.submit({
      name: name.trim(),
      format: 'IN_ARTICLE',
      floorCpmInr: 0,
      ...(optimized ? {} : { style: look }),
    })
  }

  return { create, name, look, optimized, onName: changed(setName), onLook, onOptimized, submit }
}

/** "New in-article ad": the look of a native ad that sits between paragraphs. */
export function InArticleAdUnitEditor(): React.JSX.Element {
  const draft = useInArticleDraft()
  const { create, name } = draft
  return (
    <AdUnitEditorShell
      title="New in-article ad"
      preview={<InArticlePreview look={draft.look} />}
      panel={
        <>
          <AdUnitNameField value={name} onChange={draft.onName} />
          <CollapsibleSection title="Style" defaultOpen>
            <InArticleStyleFields
              look={draft.look}
              optimized={draft.optimized}
              onLook={draft.onLook}
              onOptimized={draft.onOptimized}
            />
          </CollapsibleSection>
          <EditorError message={create.error} />
        </>
      }
      footer={
        <InArticleEditorFooter
          submitting={create.submitting}
          disabled={create.submitting || name.trim().length < 2}
          onSubmit={draft.submit}
        />
      }
    />
  )
}
