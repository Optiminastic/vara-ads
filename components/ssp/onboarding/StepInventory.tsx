'use client'

import {
  AD_FORMAT_LABELS,
  type AdFormat,
  AdFormatEnum,
  type SspOnboardingStep2Input,
  TRAFFIC_BUCKET_LABELS,
  TrafficBucketEnum,
} from './types'

type Errors = Partial<Record<keyof SspOnboardingStep2Input, string>>

interface Props {
  values: SspOnboardingStep2Input
  errors: Errors
  onChange: (patch: Partial<SspOnboardingStep2Input>) => void
}

const LABEL = 'text-[11px] font-medium text-[rgba(55,50,47,0.5)] uppercase tracking-[0.07em]'

function optionClass(active: boolean): string {
  return `h-10 rounded-md border text-xs font-medium transition-all ${
    active
      ? 'bg-[#37322F] text-white border-[#37322F]'
      : 'bg-white text-[#37322F] border-[#E0DEDB] hover:border-[rgba(55,50,47,0.32)]'
  }`
}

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
        <label className={LABEL}>Ad formats accepted</label>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {AdFormatEnum.options.map(f => (
            <button
              key={f}
              type="button"
              onClick={() => toggleFormat(f)}
              className={optionClass(values.adFormats.includes(f))}
            >
              {AD_FORMAT_LABELS[f]}
            </button>
          ))}
        </div>
        {errors.adFormats && <p className="text-xs text-red-600">{errors.adFormats}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <label className={LABEL}>Estimated monthly impressions</label>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {TrafficBucketEnum.options.map(b => (
            <button
              key={b}
              type="button"
              onClick={() => onChange({ monthlyImpressions: b })}
              className={optionClass(values.monthlyImpressions === b)}
            >
              {TRAFFIC_BUCKET_LABELS[b]}
            </button>
          ))}
        </div>
        {errors.monthlyImpressions && (
          <p className="text-xs text-red-600">{errors.monthlyImpressions}</p>
        )}
      </div>

      <p className="rounded-md border border-[#E0DEDB] bg-white px-4 py-3 text-xs leading-relaxed text-[rgba(55,50,47,0.6)]">
        Earnings are tracked in ₹ and paid out to your bank account or UPI ID after review. You can
        set floor prices per placement from the Inventory page.
      </p>
    </div>
  )
}
