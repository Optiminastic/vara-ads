import { Badge } from '@/components/ui/badge'
import { CircleCheckIcon, CircleXmarkIcon, IdBadgeIcon } from '@/icons'
import { shortDateLabel } from '@/lib/dateLabel'
import { signInMethodsLabel } from '@/lib/signInMethods'

import { EditNameDialog } from './EditNameDialog'
import { InfoField } from './InfoField'
import { SettingsCard } from './SettingsCard'

interface Props {
  name: string
  email: string
  image: string | null
  emailVerified: boolean
  createdAt: Date
  /** Provider ids from loadSignInMethods, the same source as Access & security. */
  methods: string[]
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0]?.toUpperCase())
    .join('')
}

function Avatar({ name, image }: Pick<Props, 'name' | 'image'>): React.JSX.Element {
  if (image) {
    return (
      // Google profile photos come from many hosts; next/image would need each listed.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt=""
        className="size-12 rounded-full border border-[rgba(55,50,47,0.12)] object-cover"
      />
    )
  }
  return (
    <div
      aria-hidden
      className="flex size-12 items-center justify-center rounded-full border border-[rgba(55,50,47,0.12)] bg-[#F0ECE6] text-[14px] font-medium text-[#37322F]"
    >
      {initials(name) || '·'}
    </div>
  )
}

function VerifiedBadge({ verified }: { verified: boolean }): React.JSX.Element {
  const tone = verified
    ? 'bg-[#E8F5E9] text-[#15803D] border-[rgba(21,128,61,0.2)]'
    : 'bg-[#FFF3E8] text-[#C2410C] border-[rgba(194,65,12,0.2)]'
  return (
    <Badge
      variant="outline"
      className={`h-3.5 gap-0.5 px-1 text-[8px] tracking-widest uppercase ${tone}`}
    >
      {verified ? (
        <CircleCheckIcon className="size-2.5" />
      ) : (
        <CircleXmarkIcon className="size-2.5" />
      )}
      {verified ? 'Verified' : 'Unverified'}
    </Badge>
  )
}

export function ProfileCard({
  name,
  email,
  image,
  emailVerified,
  createdAt,
  methods,
}: Props): React.JSX.Element {
  return (
    <SettingsCard
      title="Profile"
      icon={<IdBadgeIcon className="text-muted-foreground size-3" />}
      action={<EditNameDialog name={name} />}
    >
      <div className="flex items-start gap-3">
        <Avatar name={name} image={image} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[15px] leading-tight font-medium tracking-tight text-[#37322F]">
            {name}
          </div>
          <div className="text-muted-foreground mt-0.5 flex items-center gap-1.5 truncate text-[11px]">
            <span className="truncate">{email}</span>
            <VerifiedBadge verified={emailVerified} />
          </div>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-dashed border-[rgba(55,50,47,0.1)] pt-3">
        <InfoField label="Member since">{shortDateLabel(createdAt)}</InfoField>
        <InfoField label="Sign-in method">{signInMethodsLabel(methods)}</InfoField>
      </div>
    </SettingsCard>
  )
}
