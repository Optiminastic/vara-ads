'use client'

import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'

interface SiteFieldProps {
  website: string
  noSiteYet: boolean
  error?: string | undefined
  onChange: (patch: { website?: string; noSiteYet?: boolean }) => void
}

export function SiteField({
  website,
  noSiteYet,
  error,
  onChange,
}: SiteFieldProps): React.JSX.Element {
  return (
    <div className="space-y-3">
      <Input
        id="website"
        value={website}
        disabled={noSiteYet}
        onChange={e => onChange({ website: e.target.value })}
        placeholder="Website, e.g. example.com"
        autoComplete="url"
        inputMode="url"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? 'website-error' : undefined}
        className="h-11 max-w-sm bg-white text-sm"
      />
      {error && (
        <p id="website-error" className="text-[12px] text-[#B91C1C]">
          {error}
        </p>
      )}
      <label className="flex w-fit cursor-pointer items-center gap-2 text-[13px] text-[#37322F]/80">
        <Checkbox checked={noSiteYet} onCheckedChange={v => onChange({ noSiteYet: v === true })} />I
        don&apos;t have a site yet
      </label>
    </div>
  )
}
