'use client'

import { AudienceFormActions } from './AudienceFormActions'
import { AudienceTargeting } from './AudienceTargeting'
import { type EditableAudience, useAudienceForm } from './useAudienceForm'

interface AudienceFormProps {
  /** Set when editing an existing audience. */
  audience?: EditableAudience
  /** Validated in-app path to go back to after creating (e.g. the new ad group form). */
  returnTo?: string
}

/** Create / edit audience form: name + targeting rules. */
export function AudienceForm({ audience, returnTo }: AudienceFormProps): React.JSX.Element {
  const form = useAudienceForm(audience, returnTo)

  return (
    <form
      onSubmit={form.onSubmit}
      className="flex w-full flex-col gap-4 rounded-xl border border-[rgba(55,50,47,0.12)] bg-white p-5 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]"
    >
      <label className="space-y-1.5">
        <span className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
          Name *
        </span>
        <input
          value={form.name}
          onChange={e => form.setName(e.target.value)}
          placeholder="e.g. Mumbai mobile shoppers"
          maxLength={80}
          className="h-9 w-full rounded-md border border-[rgba(55,50,47,0.15)] bg-white px-3 text-sm text-[#37322F] outline-none focus:border-[#37322F]"
        />
      </label>

      <AudienceTargeting rules={form.rules} onChange={form.patchRules} />

      {form.error && (
        <p className="rounded-md bg-[#FDECEC] px-3 py-2 text-xs text-[#B91C1C]">{form.error}</p>
      )}

      <AudienceFormActions saving={form.saving} editing={Boolean(audience)} returnTo={returnTo} />
    </form>
  )
}
