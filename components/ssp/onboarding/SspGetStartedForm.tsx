'use client'

import { Button } from '@/components/ui/button'
import { type SspGetStarted, useSspGetStarted } from '@/hooks/useSspGetStarted'

import { OnboardingRow } from './OnboardingRow'
import { PaymentCountryField } from './PaymentCountryField'
import { SiteField } from './SiteField'
import { SuggestionsField } from './SuggestionsField'
import { TermsField } from './TermsField'

type PaymentAndTermsRowsProps = Pick<SspGetStarted, 'draft' | 'errors' | 'update'>

function PaymentAndTermsRows({
  draft,
  errors,
  update,
}: PaymentAndTermsRowsProps): React.JSX.Element {
  return (
    <>
      <OnboardingRow label="Your payment country" htmlFor="paymentCountry">
        <PaymentCountryField
          value={draft.paymentCountry}
          onChange={v => update({ paymentCountry: v })}
        />
      </OnboardingRow>
      <OnboardingRow label="Our terms and conditions">
        <TermsField
          accepted={draft.acceptTerms}
          error={errors.acceptTerms}
          onChange={v => update({ acceptTerms: v })}
        />
      </OnboardingRow>
    </>
  )
}

interface FormFooterProps {
  serverError: string
  submitting: boolean
}

function FormFooter({ serverError, submitting }: FormFooterProps): React.JSX.Element {
  return (
    <div className="flex flex-col-reverse gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <p role="alert" className="text-[12px] text-[#B91C1C]">
        {serverError}
      </p>
      <Button type="submit" disabled={submitting} className="h-10 rounded-full px-6 text-[13px]">
        {submitting ? 'Setting up…' : 'Start using Varaads'}
      </Button>
    </div>
  )
}

/** Publisher "Let's get you started" card (modelled on the AdSense sign-up page). */
export function SspGetStartedForm(): React.JSX.Element {
  const { draft, errors, serverError, submitting, update, submit } = useSspGetStarted()
  return (
    <form
      noValidate
      onSubmit={e => {
        e.preventDefault()
        void submit()
      }}
      className="overflow-hidden rounded-xl border border-[rgba(55,50,47,0.12)] bg-white shadow-[0_1px_0_rgba(255,255,255,0.6),0_8px_24px_-12px_rgba(55,50,47,0.12)]"
    >
      <OnboardingRow label="Your site" htmlFor="website">
        <SiteField
          website={draft.website}
          noSiteYet={draft.noSiteYet}
          error={errors.website}
          onChange={update}
        />
      </OnboardingRow>
      <OnboardingRow label="Get more out of Varaads">
        <SuggestionsField
          value={draft.wantsSuggestions}
          error={errors.wantsSuggestions}
          onChange={v => update({ wantsSuggestions: v })}
        />
      </OnboardingRow>
      <PaymentAndTermsRows draft={draft} errors={errors} update={update} />
      <FormFooter serverError={serverError} submitting={submitting} />
    </form>
  )
}
