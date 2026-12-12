'use client'

import type { UseFormReturn } from 'react-hook-form'

import { BUSINESS_TYPES, BUSINESS_TYPE_LABELS } from '@/components/onboarding/types'

import { ControlledInput } from './ControlledInput'
import { DialogField } from './DialogField'
import type { WorkspaceForm } from './types'

interface Props {
  form: UseFormReturn<WorkspaceForm>
}

function BusinessTypeSelect({ form }: Props): React.JSX.Element {
  return (
    <DialogField id="ws-type" label="Business type">
      <select
        id="ws-type"
        className="border-input h-9 w-full rounded-md border bg-white px-3 text-sm text-[#37322F]"
        {...form.register('businessType')}
      >
        <option value="">Not set</option>
        {BUSINESS_TYPES.map(t => (
          <option key={t} value={t}>
            {BUSINESS_TYPE_LABELS[t]}
          </option>
        ))}
      </select>
    </DialogField>
  )
}

/** Name, website and business type inputs of the workspace dialog. */
export function WorkspaceFormFields({ form }: Props): React.JSX.Element {
  const errors = form.formState.errors
  const nameErr = errors.projectName?.message
  const urlErr = errors.websiteUrl?.message
  return (
    <div className="space-y-3">
      <DialogField id="ws-name" label="Workspace name" error={nameErr}>
        <ControlledInput id="ws-name" control={form.control} name="projectName" />
      </DialogField>
      <DialogField
        id="ws-url"
        label="Website"
        error={urlErr}
        hint="Optional. Leave empty to remove it."
      >
        <ControlledInput
          id="ws-url"
          control={form.control}
          name="websiteUrl"
          type="url"
          inputMode="url"
          placeholder="https://example.com"
        />
      </DialogField>
      <BusinessTypeSelect form={form} />
    </div>
  )
}
