'use client'

import Link from 'next/link'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { type CreateAdUnit, useCreateAdUnit } from '@/hooks/useCreateAdUnit'

import { AdSizeField, type DisplaySizeDraft } from './AdSizeField'
import { AdUnitEditorShell } from './AdUnitEditorShell'
import { AdUnitNameField } from './AdUnitNameField'
import { DisplayAdPreview } from './DisplayAdPreview'
import { EditorError } from './EditorError'

interface DisplayEditorFooterProps {
  submitting: boolean
  disabled: boolean
  onSubmit: () => void
}

function DisplayEditorFooter({
  submitting,
  disabled,
  onSubmit,
}: DisplayEditorFooterProps): React.JSX.Element {
  return (
    <>
      <Button asChild variant="ghost" className="h-9 text-xs">
        <Link href="/dashboard/ads?tab=units">Cancel</Link>
      </Button>
      <Button onClick={onSubmit} disabled={disabled} className="h-9 px-6 text-xs">
        {submitting ? 'Creating…' : 'Create'}
      </Button>
    </>
  )
}

interface DisplayDraft {
  create: CreateAdUnit
  name: string
  size: DisplaySizeDraft
  onName: (v: string) => void
  onSize: (p: Partial<DisplaySizeDraft>) => void
  submit: () => void
}

function useDisplayDraft(): DisplayDraft {
  const create = useCreateAdUnit()
  const [name, setName] = useState('')
  const [size, setSize] = useState<DisplaySizeDraft>({
    mode: 'responsive',
    width: '300',
    height: '250',
  })
  const edit =
    <T,>(fn: (v: T) => void) =>
    (v: T): void => {
      fn(v)
      create.clearError()
    }

  const submit = (): void => {
    const custom = size.mode === 'custom'
    void create.submit({
      name: name.trim(),
      format: 'BANNER',
      ...(custom ? { width: Number(size.width), height: Number(size.height) } : {}),
      floorCpmInr: 0,
    })
  }

  return {
    create,
    name,
    size,
    onName: edit(setName),
    onSize: edit((p: Partial<DisplaySizeDraft>) => setSize(s => ({ ...s, ...p }))),
    submit,
  }
}

/** "New display ad unit": responsive or any custom size. */
export function DisplayAdUnitEditor(): React.JSX.Element {
  const { create, name, size, onName, onSize, submit } = useDisplayDraft()
  return (
    <AdUnitEditorShell
      title="New display ad unit"
      preview={<DisplayAdPreview size={size} />}
      panel={
        <>
          <AdUnitNameField value={name} onChange={onName} />
          <AdSizeField value={size} onChange={onSize} />
          <EditorError message={create.error} />
        </>
      }
      footer={
        <DisplayEditorFooter
          submitting={create.submitting}
          disabled={create.submitting || name.trim().length < 2}
          onSubmit={submit}
        />
      }
    />
  )
}
