import { Card, CardContent } from "@/components/ui/card"
import type { Portal } from "@/lib/hosts"

interface SignOutEverywhereProps {
  sessions: Record<Portal, number>
  /** The current session is recent enough to allow this action. */
  recent: boolean
  /** Starts this app's login again, returning here. */
  reauthHref: string
  rateLimited: boolean
}

const BUTTON =
  "h-9 px-4 rounded-md bg-[#B91C1C] text-white text-[12px] font-medium hover:bg-[#991B1B] transition-colors"

/**
 * Confirmation for "Sign out of all apps and devices". Normal logout only ends
 * this app; this ends every DSP and SSP session and pending login, everywhere.
 */
export function SignOutEverywhere({ sessions, recent, reauthHref, rateLimited }: SignOutEverywhereProps): React.JSX.Element {
  return (
    <Card className="border-[rgba(55,50,47,0.12)]">
      <CardContent className="flex flex-col gap-3 p-5 text-[13px] text-[#37322F]">
        <p>
          This signs you out of <strong>both</strong> Varaads apps on <strong>every device</strong>: {sessions.dsp} DSP
          and {sessions.ssp} SSP session(s), plus any sign-in in progress. You will need to sign in to each app again.
        </p>
        <p className="text-[12px] text-muted-foreground">
          To sign out of just this app on this device, use the normal sign-out button instead.
        </p>
        {rateLimited && <p className="text-[12px] text-[#B91C1C]">Too many attempts. Please try again later.</p>}
        {recent ? (
          <form method="post" action="/auth/logout-all">
            <button type="submit" className={BUTTON}>
              Sign out of all apps and devices
            </button>
          </form>
        ) : (
          <div className="flex flex-col gap-2">
            <p className="text-[12px] text-[#A16207]">
              For your security, please sign in again to confirm. This is required when your current sign-in is more
              than 15 minutes old.
            </p>
            <a href={reauthHref} className={`${BUTTON} inline-flex w-fit items-center bg-[#37322F] hover:bg-[#2A2520]`}>
              Sign in again to continue
            </a>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
