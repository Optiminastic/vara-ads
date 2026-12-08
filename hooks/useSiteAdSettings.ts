'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { toast } from 'sonner'

import type { SiteAdFormat, SiteAdSettings } from '@/components/ssp/site-ads/types'
import { saveSiteAdSettings } from '@/services/ssp'

export interface SiteAdSettingsState {
  draft: SiteAdSettings
  dirty: boolean
  saving: boolean
  setAutoAds: (on: boolean) => void
  toggle: (format: SiteAdFormat, on: boolean) => void
  apply: () => Promise<void>
}

const same = (a: SiteAdSettings, b: SiteAdSettings): boolean =>
  a.autoAds === b.autoAds &&
  a.formats.length === b.formats.length &&
  a.formats.every(f => b.formats.includes(f))

/** The right-hand "Ad settings" panel: draft, changes and "Apply to site". */
export function useSiteAdSettings(siteId: string, initial: SiteAdSettings): SiteAdSettingsState {
  const router = useRouter()
  const [saved, setSaved] = useState<SiteAdSettings>(initial)
  const [draft, setDraft] = useState<SiteAdSettings>(initial)
  const [saving, setSaving] = useState(false)

  const setAutoAds = (on: boolean): void =>
    setDraft(d => ({
      autoAds: on,
      formats: on && d.formats.length === 0 ? ['ANCHOR', 'IN_PAGE'] : d.formats,
    }))
  const toggle = (format: SiteAdFormat, on: boolean): void =>
    setDraft(d => ({
      ...d,
      formats: on
        ? [...d.formats.filter(f => f !== format), format]
        : d.formats.filter(f => f !== format),
    }))

  const apply = async (): Promise<void> => {
    setSaving(true)
    try {
      const next = await saveSiteAdSettings(siteId, draft)
      setSaved(next)
      setDraft(next)
      toast.success('Ad settings applied to your site')
      router.refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't save the ad settings")
    } finally {
      setSaving(false)
    }
  }

  return { draft, dirty: !same(draft, saved), saving, setAutoAds, toggle, apply }
}
