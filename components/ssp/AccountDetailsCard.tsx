import { PAYOUT_COUNTRIES } from '@/components/ssp/onboarding/types'
import { Card, CardContent } from '@/components/ui/card'

interface AccountDetailsCardProps {
  name: string | null
  email: string
  siteName: string
  paymentCountry: string | null
  termsAcceptedAt: Date | null
}

const DATE = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

function countryLabel(code: string | null): string {
  return PAYOUT_COUNTRIES.find(c => c.code === code)?.label ?? 'Not set'
}

/** Publisher account facts: who it belongs to and where payouts go. */
export function AccountDetailsCard(props: AccountDetailsCardProps): React.JSX.Element {
  const rows: [string, string][] = [
    ['Name', props.name || '—'],
    ['Email', props.email],
    ['Publisher name', props.siteName],
    ['Payment country', countryLabel(props.paymentCountry)],
    ['Terms accepted', props.termsAcceptedAt ? DATE.format(props.termsAcceptedAt) : '—'],
  ]
  return (
    <Card className="gap-0border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <CardContent className="p-4 sm:p-5">
        <h2 className="text-muted-foreground mb-2 text-[10px] font-semibold tracking-widest uppercase">
          Account details
        </h2>
        <dl className="divide-y divide-[rgba(55,50,47,0.06)]">
          {rows.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[150px_1fr] gap-3 py-2 text-[12px]">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="truncate text-[#37322F]">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-muted-foreground mt-2 text-[10px]">
          The payment country can&apos;t be changed. Contact support if it&apos;s wrong.
        </p>
      </CardContent>
    </Card>
  )
}
