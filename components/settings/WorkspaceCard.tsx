import { businessTypeLabel } from '@/components/onboarding/types'
import { CircleOpenArrowRight, GearIcon } from '@/icons'
import { shortDateLabel } from '@/lib/dateLabel'

import { EditWorkspaceDialog } from './EditWorkspaceDialog'
import { InfoField } from './InfoField'
import { MakeDefaultButton } from './MakeDefaultButton'
import { SettingsCard } from './SettingsCard'
import { WorkspaceIdTag } from './WorkspaceIdTag'
import type { AccountMembership, WorkspaceInfo } from './types'

interface Props {
  workspace: WorkspaceInfo
  membership: AccountMembership
}

const ROLE_LABEL: Record<string, string> = { OWNER: 'Owner', ADMIN: 'Admin', MEMBER: 'Member' }

function DefaultField({ id, isDefault }: { id: string; isDefault: boolean }): React.JSX.Element {
  return (
    <InfoField label="Opens at sign-in">
      {isDefault ? 'Default account' : <MakeDefaultButton advertiserId={id} />}
    </InfoField>
  )
}

function hostFromUrl(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, '')
  } catch {
    return url
  }
}

function Website({ url }: { url: string | null }): React.JSX.Element {
  if (!url || !/^https?:\/\//i.test(url)) {
    return <p className="text-muted-foreground mt-0.5 text-[11px] italic">No website set</p>
  }
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="group text-muted-foreground mt-0.5 inline-flex items-center gap-1 text-[11px] transition-colors hover:text-[#37322F]"
    >
      <span className="truncate">{hostFromUrl(url)}</span>
      <CircleOpenArrowRight className="size-2.5 opacity-60 group-hover:opacity-100" />
    </a>
  )
}

function AccountFields({ workspace, membership }: Props): React.JSX.Element {
  return (
    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-dashed border-[rgba(55,50,47,0.1)] pt-3 lg:grid-cols-4">
      <div className="col-span-2">
        <InfoField label="Workspace ID">
          <WorkspaceIdTag id={workspace.id} />
        </InfoField>
      </div>
      <InfoField label="Business type">{businessTypeLabel(workspace.businessType)}</InfoField>
      <InfoField label="Your role">{ROLE_LABEL[membership.role] ?? membership.role}</InfoField>
      <InfoField label="Created">{shortDateLabel(workspace.createdAt)}</InfoField>
      <InfoField label="Status">{membership.status === 'ACTIVE' ? 'Active' : 'Archived'}</InfoField>
      <DefaultField id={workspace.id} isDefault={membership.isDefault} />
      <InfoField label="Last updated">{shortDateLabel(workspace.updatedAt)}</InfoField>
    </div>
  )
}

export function WorkspaceCard({ workspace, membership }: Props): React.JSX.Element {
  return (
    <SettingsCard
      title="Advertising account"
      icon={<GearIcon className="text-muted-foreground size-3" />}
      action={<EditWorkspaceDialog workspace={workspace} />}
    >
      <div className="flex items-start gap-3">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-[rgba(55,50,47,0.12)] bg-white shadow-[0_2px_6px_-1px_rgba(55,50,47,0.06)]">
          <span
            aria-hidden
            className="font-instrument-serif text-[20px] leading-none text-[#37322F] italic"
          >
            {workspace.projectName.charAt(0).toUpperCase()}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[15px] leading-tight font-medium tracking-tight text-[#37322F]">
            {workspace.projectName}
          </div>
          <Website url={workspace.websiteUrl} />
        </div>
      </div>
      <AccountFields workspace={workspace} membership={membership} />
    </SettingsCard>
  )
}
