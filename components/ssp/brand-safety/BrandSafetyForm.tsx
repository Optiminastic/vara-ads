'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import type { Vertical } from '@prisma/client'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { saveBrandSafety } from '@/services/ssp'

import { BrandSafetySection } from './BrandSafetySection'
import { CategoryToggleList } from './CategoryToggleList'
import { type BrandSafetySettings, parseDomains } from './types'

interface BrandSafetyFormProps {
  initial: BrandSafetySettings
}

function sameList(a: string[], b: string[]): boolean {
  return a.length === b.length && [...a].sort().join('\n') === [...b].sort().join('\n')
}

interface BrandSafetyFormState {
  blocked: Vertical[]
  setBlocked: (blocked: Vertical[]) => void
  domainsText: string
  changeDomains: (text: string) => void
  domains: string[]
  error: string
  saving: boolean
  dirty: boolean
  save: () => Promise<void>
}

function useBrandSafetyForm(initial: BrandSafetySettings): BrandSafetyFormState {
  const router = useRouter()
  const [blocked, setBlocked] = useState<Vertical[]>(initial.blockedVerticals)
  const [domainsText, setDomainsText] = useState(initial.blockedDomains.join('\n'))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const domains = parseDomains(domainsText)
  const dirty =
    !sameList(blocked, initial.blockedVerticals) || !sameList(domains, initial.blockedDomains)

  const save = async (): Promise<void> => {
    setSaving(true)
    setError('')
    try {
      const saved = await saveBrandSafety({ blockedVerticals: blocked, blockedDomains: domains })
      setDomainsText(saved.blockedDomains.join('\n'))
      toast.success('Brand safety saved')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save")
    } finally {
      setSaving(false)
    }
  }
  const changeDomains = (text: string): void => {
    setDomainsText(text)
    setError('')
  }

  return { blocked, setBlocked, domainsText, changeDomains, domains, error, saving, dirty, save }
}

interface SaveRowProps {
  error: string
  saving: boolean
  dirty: boolean
}

function SaveRow({ error, saving, dirty }: SaveRowProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-end gap-3">
      {error && (
        <p role="alert" className="mr-auto text-[11px] text-[#B91C1C]">
          {error}
        </p>
      )}
      <Button type="submit" disabled={saving || !dirty} className="h-9 rounded-full px-5 text-xs">
        {saving ? 'Saving…' : 'Save changes'}
      </Button>
    </div>
  )
}

/** Category switches and blocked advertiser domains, saved together. */
export function BrandSafetyForm({ initial }: BrandSafetyFormProps): React.JSX.Element {
  const { blocked, setBlocked, domainsText, changeDomains, domains, error, saving, dirty, save } =
    useBrandSafetyForm(initial)
  return (
    <form
      noValidate
      onSubmit={e => {
        e.preventDefault()
        void save()
      }}
      className="flex max-w-4xl flex-col gap-3"
    >
      <BrandSafetySection
        title="Ad categories"
        description="Turn off a category to stop ads from that kind of advertiser on all your sites."
      >
        <CategoryToggleList blocked={blocked} disabled={saving} onChange={setBlocked} />
      </BrandSafetySection>
      <BrandSafetySection
        title="Blocked advertiser domains"
        description="Ads that link to these domains never show on your sites. One per line, e.g. competitor.com."
      >
        <Textarea
          value={domainsText}
          onChange={e => changeDomains(e.target.value)}
          disabled={saving}
          rows={5}
          placeholder={'competitor.com\nexample.in'}
          aria-label="Blocked advertiser domains"
          className="max-w-xl font-mono text-[12px]"
        />
        <p className="text-muted-foreground text-[10px]">
          {domains.length} domain{domains.length === 1 ? '' : 's'} blocked
        </p>
      </BrandSafetySection>
      <SaveRow error={error} saving={saving} dirty={dirty} />
    </form>
  )
}
