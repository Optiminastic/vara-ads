'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { toast } from 'sonner'

import { WEBSITE_ERROR, isSiteLike } from '@/components/ssp/onboarding/types'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MonitorIcon } from '@/icons'
import { addSite, updateSite } from '@/services/ssp'

import type { SiteRow } from './types'

interface SiteDialogProps {
  open: boolean
  /** The site being edited; null to add a new one. */
  site: SiteRow | null
  onOpenChange: (open: boolean) => void
}

interface SiteForm {
  website: string
  changeWebsite: (value: string) => void
  error: string
  saving: boolean
  save: () => Promise<void>
}

function useSiteForm(
  open: boolean,
  site: SiteRow | null,
  onOpenChange: (open: boolean) => void,
): SiteForm {
  const router = useRouter()
  const [website, setWebsite] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    if (open) {
      setWebsite(site?.url ?? '')
      setError('')
    }
  }, [open, site])

  const save = async (): Promise<void> => {
    if (!isSiteLike(website)) return setError(WEBSITE_ERROR)
    setSaving(true)
    try {
      const saved = site ? await updateSite(site.id, website) : await addSite(website)
      toast.success(site ? `${saved.domain} updated` : `${saved.domain} added`)
      onOpenChange(false)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save the site")
    } finally {
      setSaving(false)
    }
  }
  const changeWebsite = (value: string): void => {
    setWebsite(value)
    setError('')
  }

  return { website, changeWebsite, error, saving, save }
}

interface SiteDialogHeaderProps {
  editing: boolean
}

function SiteDialogHeader({ editing }: SiteDialogHeaderProps): React.JSX.Element {
  return (
    <DialogHeader className="border-b border-[rgba(55,50,47,0.12)] bg-white px-5 py-3.5">
      <div className="flex items-center gap-1.5">
        <MonitorIcon className="size-4" />
        <DialogTitle className="text-[13px] font-medium tracking-tight text-[#37322F]">
          {editing ? 'Edit site' : 'Add a site'}
        </DialogTitle>
      </div>
      <DialogDescription className="text-muted-foreground text-[11px]">
        {editing
          ? 'Changing to a different domain sends the site for review again.'
          : 'Add a website you own. We review each site before ads show on it.'}
      </DialogDescription>
    </DialogHeader>
  )
}

interface WebsiteFieldProps {
  website: string
  error: string
  onChange: (value: string) => void
}

function WebsiteField({ website, error, onChange }: WebsiteFieldProps): React.JSX.Element {
  return (
    <div className="space-y-1.5 px-5 py-4">
      <Label htmlFor="site-website" className="text-[10px] tracking-widest uppercase">
        Website
      </Label>
      <Input
        id="site-website"
        autoFocus
        value={website}
        onChange={e => onChange(e.target.value)}
        placeholder="example.com"
        inputMode="url"
        aria-invalid={error ? true : undefined}
        className="h-9 text-sm"
      />
      {error && <p className="text-[11px] text-[#B91C1C]">{error}</p>}
    </div>
  )
}

function submitLabel(saving: boolean, editing: boolean): string {
  if (saving) return 'Saving…'
  return editing ? 'Save changes' : 'Add site'
}

interface SiteDialogFooterProps {
  saving: boolean
  editing: boolean
  onCancel: () => void
}

function SiteDialogFooter({ saving, editing, onCancel }: SiteDialogFooterProps): React.JSX.Element {
  return (
    <DialogFooter className="border-t border-[rgba(55,50,47,0.12)] bg-white px-5 py-3">
      <Button
        type="button"
        variant="outline"
        className="h-9 text-xs"
        onClick={onCancel}
        disabled={saving}
      >
        Cancel
      </Button>
      <Button type="submit" className="h-9 text-xs" disabled={saving}>
        {submitLabel(saving, editing)}
      </Button>
    </DialogFooter>
  )
}

/** Add a site, or change the address of an existing one. */
export function SiteDialog({ open, site, onOpenChange }: SiteDialogProps): React.JSX.Element {
  const { website, changeWebsite, error, saving, save } = useSiteForm(open, site, onOpenChange)
  return (
    <Dialog
      open={open}
      onOpenChange={next => {
        if (!saving) onOpenChange(next)
      }}
    >
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-[440px]">
        <form
          noValidate
          onSubmit={e => {
            e.preventDefault()
            void save()
          }}
        >
          <SiteDialogHeader editing={site !== null} />
          <WebsiteField website={website} error={error} onChange={changeWebsite} />
          <SiteDialogFooter
            saving={saving}
            editing={site !== null}
            onCancel={() => onOpenChange(false)}
          />
        </form>
      </DialogContent>
    </Dialog>
  )
}
