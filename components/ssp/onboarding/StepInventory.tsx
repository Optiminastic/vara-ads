'use client'

import {
  AD_FORMAT_LABELS,
  type AdFormat,
  type SspOnboardingStep2Input,
} from './types'

type Errors = Partial<Record<keyof SspOnboardingStep2Input, string>>

interface Props {
  values: SspOnboardingStep2Input
  errors: Errors
  onChange: (patch: Partial<SspOnboardingStep2Input>) => void
}

const FORMATS: AdFormat[] = ['BANNER', 'NATIVE', 'INTERSTITIAL', 'VIDEO']

export function StepInventory({ values, errors, onChange }: Props): React.JSX.Element {
  const toggleFormat = (f: AdFormat): void => {
    const next = values.adFormats.includes(f)
      ? values.adFormats.filter(x => x !== f)
      : [...values.adFormats, f]
    onChange({ adFormats: next })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] font-medium text-[rgba(55,50,47,0.5)] uppercase tracking-[0.07em]">
          Ad formats accepted
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {FORMATS.map(f => {
            const active = values.adFormats.includes(f)
            return (
              <button
                key={f}
                type="button"
                onClick={() => toggleFormat(f)}
                className={`h-10 rounded-md border text-xs font-medium transition-all ${
                  active
                    ? 'bg-[#37322F] text-white border-[#37322F]'
                    : 'bg-white text-[#37322F] border-[#E0DEDB] hover:border-[rgba(55,50,47,0.32)]'
                }`}
              >
                {AD_FORMAT_LABELS[f]}
              </button>
            )
          })}
        </div>
        {errors.adFormats && <p className="text-xs text-red-600">{errors.adFormats}</p>}
      </div>
    </div>
  )
}
