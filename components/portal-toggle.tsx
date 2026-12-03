import type { Portal } from '@/lib/hosts'

interface PortalToggleProps {
  current: Portal
  page: 'sign-in' | 'sign-up'
}

const OPTIONS: { portal: Portal; label: string }[] = [
  { portal: 'dsp', label: 'Advertiser (DSP)' },
  { portal: 'ssp', label: 'Publisher (SSP)' },
]

/**
 * "Advertiser (DSP) | Publisher (SSP)" switch on the sign-in / sign-up forms.
 * Each option is its own page, so the selection decides where the email form
 * and "Continue with Google" send the user. Switching drops any pending
 * app request, because that request belongs to the other platform.
 */
export function PortalToggle({ current, page }: PortalToggleProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium text-foreground/50 uppercase tracking-[0.07em]">
        {page === 'sign-in' ? 'Sign in as' : 'Register as'}
      </span>
      <div role="radiogroup" className="grid grid-cols-2 gap-1 rounded-[8px] border border-border bg-white p-1">
        {OPTIONS.map(({ portal, label }) => {
          const active = portal === current
          return (
            <a
              key={portal}
              href={`/${portal}/${page}`}
              role="radio"
              aria-checked={active}
              className={`h-8 rounded-[6px] text-[13px] font-medium flex items-center justify-center transition-colors ${
                active ? 'bg-primary text-white' : 'text-foreground/60 hover:text-foreground hover:bg-[#FAFAF9]'
              }`}
            >
              {label}
            </a>
          )
        })}
      </div>
    </div>
  )
}
