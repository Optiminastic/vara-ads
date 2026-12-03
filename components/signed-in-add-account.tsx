import { AuthShell } from '@/components/auth-shell'
import { PRIMARY_BUTTON } from '@/components/central-page'
import { PortalToggle } from '@/components/portal-toggle'
import { PORTAL_LABEL, type Portal, appStartUrl } from '@/lib/hosts'

interface SignedInAddAccountProps {
  portal: Portal
  email: string
  ownsOther: boolean
}

const WITH_ARTICLE: Record<Portal, string> = { dsp: 'an Advertiser', ssp: 'a Publisher' }

/**
 * The register page for someone already signed in (by password or Google)
 * whose Varaads account lacks this platform. Identity is already proven, so
 * there is nothing to fill in — but the account is only created when they
 * press the button (POST /account/add/confirm). Existing accounts stay as they are.
 */
export function SignedInAddAccount({ portal, email, ownsOther }: SignedInAddAccountProps): React.JSX.Element {
  const other: Portal = portal === 'dsp' ? 'ssp' : 'dsp'
  return (
    <AuthShell variant={portal}>
      <div className="mb-6">
        <h1 className="text-[34px] font-normal font-serif text-foreground tracking-tight mb-2 leading-[1.1]">
          Create {WITH_ARTICLE[portal]} account
        </h1>
        <p className="text-sm text-foreground/55 leading-relaxed">
          You&apos;re signed in as <span className="font-medium text-foreground">{email}</span>, which doesn&apos;t
          have {WITH_ARTICLE[portal]} account yet. It will be added to this same Varaads login.
        </p>
      </div>
      <div className="flex flex-col gap-4">
        <PortalToggle current={portal} page="sign-up" />
        <form method="post" action="/account/add/confirm">
          <input type="hidden" name="type" value={portal} />
          <button type="submit" className={PRIMARY_BUTTON}>
            Create {PORTAL_LABEL[portal]} account
          </button>
        </form>
      </div>
      {ownsOther && (
        <p className="text-center mt-6 text-sm text-foreground/[0.48]">
          Your {PORTAL_LABEL[other]} account stays exactly as it is.{' '}
          <a href={appStartUrl(other)} className="text-foreground font-medium underline underline-offset-2">
            Back to {PORTAL_LABEL[other]} dashboard
          </a>
        </p>
      )}
    </AuthShell>
  )
}
