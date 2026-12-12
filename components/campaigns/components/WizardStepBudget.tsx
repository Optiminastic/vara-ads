'use client'

import { Card, CardContent } from '@/components/ui/card'
import { WalletAvailableHint } from '@/components/wallet/WalletAvailableHint'
import type { WizardState } from '@/hooks/useCampaignWizard'
import { CalendarCheckIcon, SpendIcon } from '@/icons'

import { DatePickerField } from './DatePickerField'
import { WizardBiddingSection } from './WizardBiddingSection'
import { useFieldError } from './WizardErrorsContext'
import { WizardStepSection as Section } from './WizardStepSection'
import { TextField } from './form-fields'

interface Props {
  state: WizardState
  update: (patch: Partial<WizardState>) => void
}

function BudgetFields({ state, update }: Props): React.JSX.Element {
  const budgetError = useFieldError('budgetInr')
  const capError = useFieldError('dailyCapInr')
  return (
    <div className="grid grid-cols-2 gap-3">
      <TextField
        label="Total budget"
        value={state.budgetInr}
        onChange={v => update({ budgetInr: v })}
        type="number"
        min={500}
        step="0.01"
        required
        prefix="₹"
        hint="Minimum ₹500"
        error={budgetError}
      />
      <TextField
        label="Daily cap"
        value={state.dailyCapInr}
        onChange={v => update({ dailyCapInr: v })}
        type="number"
        min={100}
        step="0.01"
        placeholder="Optional"
        prefix="₹"
        hint="Min ₹100 · leave blank for no daily limit"
        error={capError}
      />
    </div>
  )
}

function ScheduleFields({ state, update }: Props): React.JSX.Element {
  const startError = useFieldError('startDate')
  const endError = useFieldError('endDate')
  return (
    <div className="grid grid-cols-2 gap-3">
      <DatePickerField
        label="Start date"
        value={state.startDate}
        onChange={v => update({ startDate: v })}
        error={startError}
      />
      <DatePickerField
        label="End date"
        value={state.endDate}
        onChange={v => update({ endDate: v })}
        placeholder="Open-ended"
        hint="Leave blank to run indefinitely"
        error={endError}
      />
    </div>
  )
}

export function WizardStepBudget({ state, update }: Props): React.JSX.Element {
  return (
    <Card className="gap-0 border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <CardContent className="space-y-3 p-4">
        <Section icon={SpendIcon} tint="bg-[#E8F5E9] text-[#15803D]" title="Budget">
          <BudgetFields state={state} update={update} />
          <WalletAvailableHint budgetInr={state.budgetInr} willActivate />
        </Section>

        <WizardBiddingSection state={state} update={update} />

        <Section icon={CalendarCheckIcon} tint="bg-[#FFF3E8] text-[#C2410C]" title="Schedule">
          <ScheduleFields state={state} update={update} />
        </Section>
      </CardContent>
    </Card>
  )
}
