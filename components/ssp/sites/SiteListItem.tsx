import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { FilePenIcon, MonitorIcon, TrashIcon } from '@/icons'

import { SITE_STATUS, type SiteListRow } from './types'

const DATE = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

interface SiteIdentityProps {
  domain: string
  url: string
}

function SiteIdentity({ domain, url }: SiteIdentityProps): React.JSX.Element {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-[#F0ECE6] text-[#37322F]">
        <MonitorIcon className="size-3.5" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-[13px] font-medium text-[#37322F]">{domain}</p>
        <p className="text-muted-foreground truncate text-[10px]">{url}</p>
      </div>
    </div>
  )
}

interface SiteRowActionsProps {
  domain: string
  onEdit: () => void
  onRemove: () => void
}

function SiteRowActions({ domain, onEdit, onRemove }: SiteRowActionsProps): React.JSX.Element {
  return (
    <div className="flex w-[60px] justify-end gap-0.5" onClick={e => e.stopPropagation()}>
      <Button
        variant="ghost"
        size="icon"
        title={`Edit ${domain}`}
        aria-label={`Edit ${domain}`}
        onClick={onEdit}
        className="h-7 w-7 hover:bg-[#F0ECE6]"
      >
        <FilePenIcon className="size-3.5" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        title={`Remove ${domain}`}
        aria-label={`Remove ${domain}`}
        onClick={onRemove}
        className="h-7 w-7 hover:bg-[#FEE2E2] hover:text-[#B91C1C]"
      >
        <TrashIcon className="size-3.5" />
      </Button>
    </div>
  )
}

interface SiteListItemProps {
  site: SiteListRow
  onShowCode: () => void
  onEdit: () => void
  onRemove: () => void
}

/** One site in the sites table: identity, code status, review status and actions. */
export function SiteListItem({
  site,
  onShowCode,
  onEdit,
  onRemove,
}: SiteListItemProps): React.JSX.Element {
  return (
    <li
      tabIndex={0}
      onClick={onShowCode}
      onKeyDown={e => {
        if (e.key === 'Enter') onShowCode()
      }}
      title={`Show the Varaads code for ${site.domain}`}
      className="grid cursor-pointer grid-cols-[1fr_auto_auto_auto_auto] items-center gap-4 px-4 py-3 transition-colors hover:bg-[#F7F5F3]/60"
    >
      <SiteIdentity domain={site.domain} url={site.url} />
      <span
        className={`w-28 text-[11px] ${site.codeVerified ? 'text-[#15803D]' : 'text-[#C2410C]'}`}
      >
        ● {site.codeVerified ? 'Verified' : 'Not added'}
      </span>
      <div className="w-28" title={SITE_STATUS[site.status].hint}>
        <Badge
          variant="outline"
          className={`h-5 px-2 text-[10px] font-medium ${SITE_STATUS[site.status].tint}`}
        >
          {SITE_STATUS[site.status].label}
        </Badge>
      </div>
      <span className="text-muted-foreground hidden w-24 text-[11px] sm:block">
        {DATE.format(new Date(site.createdAt))}
      </span>
      <SiteRowActions domain={site.domain} onEdit={onEdit} onRemove={onRemove} />
    </li>
  )
}
