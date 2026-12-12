import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { PORTALS, PORTAL_LABEL } from '@/lib/hosts'
import type { SecurityData } from '@/lib/securityData'

interface SecurityOverviewProps {
  email: string
  data: SecurityData
  signOutEverywhereHref: string
}

const METHOD_LABEL: Record<string, string> = { credential: 'Email & password', google: 'Google' }

/** What the Password row says, in user terms (audit #42). */
function passwordNote(methods: string[]): string {
  if (!methods.includes('credential')) return 'None needed: you sign in with Google.'
  return 'Set. Forgot it? Contact Varaads support to reset it.'
}

function Row({ label, children }: { label: string; children: React.ReactNode }): React.JSX.Element {
  return (
    <div className="flex items-center justify-between gap-4 border-t border-[rgba(55,50,47,0.08)] px-4 py-3 first:border-t-0">
      <span className="text-muted-foreground text-[11px] tracking-widest uppercase">{label}</span>
      <div className="flex flex-wrap justify-end gap-1.5 text-[12px] text-[#37322F]">
        {children}
      </div>
    </div>
  )
}

/** Read-only view of how this Varaads login is secured, plus the global sign-out entry point. */
export function SecurityOverview({
  email,
  data,
  signOutEverywhereHref,
}: SecurityOverviewProps): React.JSX.Element {
  return (
    <Card className="gap-0 overflow-hidden border-[rgba(55,50,47,0.12)] py-0">
      <CardContent className="p-0">
        <Row label="Login email">{email}</Row>
        <Row label="Sign-in methods">
          {data.methods.map(m => (
            <Badge key={m} variant="outline" className="h-5 px-2 text-[10px]">
              {METHOD_LABEL[m] ?? m}
            </Badge>
          ))}
        </Row>
        <Row label="Workspaces">
          {PORTALS.filter(p => data.workspaces[p]).map(p => (
            <Badge key={p} variant="outline" className="h-5 px-2 text-[10px]">
              {PORTAL_LABEL[p]} ({p.toUpperCase()})
            </Badge>
          ))}
        </Row>
        <Row label="Active sessions">
          <span className="tabular-nums">
            DSP {data.sessions.dsp} · SSP {data.sessions.ssp}
          </span>
        </Row>
        <Row label="Sign out everywhere">
          <a href={signOutEverywhereHref} className="font-medium underline underline-offset-2">
            Sign out of all apps and devices
          </a>
        </Row>
        <Row label="Password">
          <span className="text-muted-foreground">{passwordNote(data.methods)}</span>
        </Row>
      </CardContent>
    </Card>
  )
}
