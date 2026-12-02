'use client'

import { Field } from '@/components/onboarding/Field'

import {
  INVENTORY_CATEGORY_LABELS,
  type InventoryCategory,
  InventoryCategoryEnum,
  type SspOnboardingStep1Input,
} from './types'

type Errors = Partial<Record<keyof SspOnboardingStep1Input, string>>

interface Props {
  values: SspOnboardingStep1Input
  errors: Errors
  onChange: (patch: Partial<SspOnboardingStep1Input>) => void
}

const CATEGORIES: readonly InventoryCategory[] = InventoryCategoryEnum.options

export function StepSite({ values, errors, onChange }: Props): React.JSX.Element {
  return (
    <div className="flex flex-col gap-4">
      <Field
        label="Site name"
        placeholder="Acme Daily News"
        value={values.siteName}
        onChange={e => onChange({ siteName: e.target.value })}
        error={errors.siteName}
        required
      />

      <Field
        label="Primary URL"
        placeholder="https://acme.in"
        value={values.primaryUrl}
        onChange={e => onChange({ primaryUrl: e.target.value })}
        error={errors.primaryUrl}
        required
      />

      <Field
        label="Contact email"
        type="email"
        placeholder="ads@acme.in"
        value={values.contactEmail ?? ''}
        onChange={e => onChange({ contactEmail: e.target.value })}
        error={errors.contactEmail}
        optional
      />

      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Telegram"
          prefix="@"
          placeholder="acmenews"
          value={values.telegramHandle ?? ''}
          onChange={e => onChange({ telegramHandle: e.target.value })}
          error={errors.telegramHandle}
          optional
        />
        <Field
          label="Discord"
          prefix="#"
          placeholder="acme"
          value={values.discordHandle ?? ''}
          onChange={e => onChange({ discordHandle: e.target.value })}
          error={errors.discordHandle}
          optional
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] font-medium tracking-[0.07em] text-[rgba(55,50,47,0.5)] uppercase">
          Inventory category
        </label>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {CATEGORIES.map(c => {
            const active = values.inventoryCategory === c
            return (
              <button
                key={c}
                type="button"
                onClick={() => onChange({ inventoryCategory: c })}
                className={`h-10 rounded-md border text-xs font-medium transition-all ${
                  active
                    ? 'border-[#37322F] bg-[#37322F] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(55,50,47,0.18)]'
                    : 'border-[#E0DEDB] bg-white text-[#37322F] hover:border-[rgba(55,50,47,0.32)]'
                }`}
              >
                {INVENTORY_CATEGORY_LABELS[c]}
              </button>
            )
          })}
        </div>
        {errors.inventoryCategory && (
          <p className="text-xs text-red-600">{errors.inventoryCategory}</p>
        )}
      </div>
    </div>
  )
}
