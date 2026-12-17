'use client'

import { Controller, type UseFormReturn } from 'react-hook-form'

import { ControlledInput } from '@/components/settings/ControlledInput'
import { Button } from '@/components/ui/button'
import { DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { useCopyGoogleAdsCampaign } from '@/hooks/useCopyGoogleAdsCampaign'
import { VERTICAL_OPTIONS } from '@/lib/campaignOptions'

import type { CopyFormInput, CopyFormValues } from './importedTypes'

type Form = UseFormReturn<CopyFormInput, unknown, CopyFormValues>

interface Props {
  form: Form
  run: ReturnType<typeof useCopyGoogleAdsCampaign>
  onCancel: () => void
}

function FieldError({
  id,
  message,
}: {
  id?: string
  message: string | undefined
}): React.JSX.Element | null {
  return message ? (
    <p id={id} className="text-[11px] text-[#B91C1C]">
      {message}
    </p>
  ) : null
}

function VerticalField({ form }: { form: Form }): React.JSX.Element {
  const error = form.formState.errors.vertical?.message
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor="copy-vertical" className="text-xs">
        Industry
      </Label>
      <Controller
        control={form.control}
        name="vertical"
        render={({ field }) => (
          <Select value={field.value} onValueChange={field.onChange}>
            <SelectTrigger id="copy-vertical" className="h-9 text-xs" aria-invalid={!!error}>
              <SelectValue placeholder="Pick an industry" />
            </SelectTrigger>
            <SelectContent>
              {VERTICAL_OPTIONS.map(o => (
                <SelectItem key={o.value} value={o.value} className="text-xs">
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
      <FieldError message={error} />
    </div>
  )
}

function BudgetField({ form }: { form: Form }): React.JSX.Element {
  const error = form.formState.errors.budgetInr?.message
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor="copy-budget" className="text-xs">
        Total budget (₹)
      </Label>
      <ControlledInput
        id="copy-budget"
        control={form.control}
        name="budgetInr"
        inputMode="numeric"
        className="h-9 text-xs"
      />
      <p className="text-muted-foreground text-[11px]">
        Nothing is charged now. The draft only reserves money from your wallet when you launch it.
      </p>
      <FieldError id="copy-budget-error" message={error} />
    </div>
  )
}

/** The two things Google Ads can't tell us: the industry and a rupee budget. */
export function CopyCampaignForm({ form, run, onCancel }: Props): React.JSX.Element {
  return (
    <form className="flex flex-col gap-3" onSubmit={e => void form.handleSubmit(run.copy)(e)}>
      <VerticalField form={form} />
      <BudgetField form={form} />
      {run.error && (
        <p role="alert" className="text-xs text-[#B91C1C]">
          {run.error}
        </p>
      )}
      <DialogFooter>
        <Button
          type="button"
          variant="ghost"
          className="h-9 text-xs"
          disabled={run.busy}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button type="submit" className="h-9 text-xs" disabled={run.busy}>
          {run.busy ? 'Copying…' : 'Create draft'}
        </Button>
      </DialogFooter>
    </form>
  )
}
