'use client'

import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import type { SiteAdSettingsState } from '@/hooks/useSiteAdSettings'
import { LabelInfoIcon } from '@/icons'

import { AD_FORMAT_KEYS, SITE_AD_FORMATS, type SiteAdFormat } from './types'

interface AdSettingsPanelProps {
  settings: SiteAdSettingsState
  onShowVignette: () => void
}

interface AutoAdsSectionProps {
  autoAds: boolean
  onAutoAds: (on: boolean) => void
}

interface FormatItemProps {
  formatKey: SiteAdFormat
  settings: SiteAdSettingsState
  onShowVignette: () => void
}

interface ApplyFooterProps {
  settings: SiteAdSettingsState
}

function AutoAdsSection({ autoAds, onAutoAds }: AutoAdsSectionProps): React.JSX.Element {
  return (
    <div className="space-y-3 border-b border-[rgba(55,50,47,0.08)] px-5 py-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium text-[#37322F]">Auto ads</p>
          <p className="text-muted-foreground mt-0.5 text-[11px]">
            Show ads across your site in the formats you choose below.
          </p>
        </div>
        <Switch checked={autoAds} onCheckedChange={onAutoAds} aria-label="Auto ads" />
      </div>
      <div className="flex gap-2 rounded-lg border border-[rgba(55,50,47,0.12)] bg-[#FBFAF8] p-2.5 text-[10.5px] text-[#37322F]/75">
        <LabelInfoIcon className="mt-0.5 size-3.5 shrink-0" />
        <span>
          The preview uses sample ads. Real ads appear once your code is verified and Varaads starts
          serving.
        </span>
      </div>
    </div>
  )
}

function FormatItem({
  formatKey: key,
  settings,
  onShowVignette,
}: FormatItemProps): React.JSX.Element {
  const { draft } = settings
  return (
    <li
      className={`border-b border-[rgba(55,50,47,0.08)] px-5 py-3.5 ${draft.autoAds ? '' : 'opacity-50'}`}
    >
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={`fmt-${key}`} className="text-[12.5px] font-medium text-[#37322F]">
          {SITE_AD_FORMATS[key].label}
        </label>
        <Switch
          id={`fmt-${key}`}
          checked={draft.formats.includes(key)}
          disabled={!draft.autoAds}
          onCheckedChange={on => settings.toggle(key, on)}
        />
      </div>
      <p className="text-muted-foreground mt-1 text-[10.5px] leading-relaxed">
        {SITE_AD_FORMATS[key].description}
      </p>
      {key === 'VIGNETTE' && draft.autoAds && draft.formats.includes(key) && (
        <button
          type="button"
          onClick={onShowVignette}
          className="mt-1 text-[10.5px] font-medium text-[#37322F] underline underline-offset-2"
        >
          Show it again
        </button>
      )}
    </li>
  )
}

function ApplyFooter({ settings }: ApplyFooterProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-end gap-3 border-t border-[rgba(55,50,47,0.1)] px-5 py-3">
      {settings.dirty && (
        <span className="text-muted-foreground text-[10.5px]">Unsaved changes</span>
      )}
      <Button
        onClick={() => void settings.apply()}
        disabled={!settings.dirty || settings.saving}
        className="h-9 px-5 text-xs"
      >
        {settings.saving ? 'Applying…' : 'Apply to site'}
      </Button>
    </div>
  )
}

/** Right-hand panel: Auto ads, the formats, and "Apply to site". */
export function AdSettingsPanel({
  settings,
  onShowVignette,
}: AdSettingsPanelProps): React.JSX.Element {
  return (
    <aside className="flex w-full shrink-0 flex-col border-l border-[rgba(55,50,47,0.1)] bg-white md:w-[340px]">
      <div className="border-b border-[rgba(55,50,47,0.1)] px-5 py-3 text-[12px] font-medium text-[#37322F]">
        Ad settings
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <AutoAdsSection autoAds={settings.draft.autoAds} onAutoAds={settings.setAutoAds} />
        <ul>
          {AD_FORMAT_KEYS.map(key => (
            <FormatItem
              key={key}
              formatKey={key}
              settings={settings}
              onShowVignette={onShowVignette}
            />
          ))}
        </ul>
      </div>
      <ApplyFooter settings={settings} />
    </aside>
  )
}
