import {
  AssetsIcon,
  CampaignsIcon,
  GearIcon,
  NavAccessSecurityIcon,
  NavAccountSettingsIcon,
  NavAdGroupsIcon,
  NavAdsIcon,
  NavAssetsItemIcon,
  NavAudiencesItemIcon,
  NavBillingSummaryIcon,
  NavCampaignsItemIcon,
  NavChannelPerformanceIcon,
  NavFeedsIcon,
  NavOverviewIcon,
  NavTransactionsIcon,
  ReceiptIcon,
} from '@/icons'

export interface NavItem {
  label: string
  href: string
  icon: React.ElementType
}

export interface NavGroup {
  label?: string
  items: NavItem[]
}

export interface NavSection {
  id: string
  label: string
  icon: React.ElementType
  groups: NavGroup[]
}

/** The assistant has its own rail button (above the avatar) and its panel lists chats. */
export const ASSISTANT_SECTION = 'assistant'
export const ASSISTANT_HOME = '/dashboard/assistant'

export function isAssistantPath(pathname: string): boolean {
  return pathname === ASSISTANT_HOME || pathname.startsWith(`${ASSISTANT_HOME}/`)
}

/** Every DSP sidebar entry. Each href is a real page under /dashboard. */
export const NAV_SECTIONS: NavSection[] = [
  {
    id: 'campaigns',
    label: 'Campaigns',
    icon: CampaignsIcon,
    groups: [
      { items: [{ label: 'Overview', href: '/dashboard', icon: NavOverviewIcon }] },
      {
        label: 'Campaigns',
        items: [
          { label: 'Campaigns', href: '/dashboard/campaigns', icon: NavCampaignsItemIcon },
          { label: 'Ad groups', href: '/dashboard/ad-groups', icon: NavAdGroupsIcon },
          { label: 'Audiences', href: '/dashboard/audiences', icon: NavAudiencesItemIcon },
          { label: 'Creatives', href: '/dashboard/ads', icon: NavAdsIcon },
        ],
      },
      {
        label: 'Imported',
        items: [
          { label: 'Google Ads', href: '/dashboard/google-ads', icon: NavChannelPerformanceIcon },
          { label: 'Meta Ads', href: '/dashboard/meta-ads', icon: NavChannelPerformanceIcon },
        ],
      },
    ],
  },
  {
    id: 'assets',
    label: 'Assets',
    icon: AssetsIcon,
    groups: [{ items: [{ label: 'Assets', href: '/dashboard/assets', icon: NavAssetsItemIcon }] }],
  },
  {
    id: 'billing',
    label: 'Billing',
    icon: ReceiptIcon,
    groups: [
      {
        items: [
          { label: 'Billing summary', href: '/dashboard/billing', icon: NavBillingSummaryIcon },
          {
            label: 'Transactions',
            href: '/dashboard/billing/transactions',
            icon: NavTransactionsIcon,
          },
        ],
      },
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: GearIcon,
    groups: [
      {
        label: 'Admin',
        items: [
          { label: 'Account settings', href: '/dashboard/settings', icon: NavAccountSettingsIcon },
          {
            label: 'Access & security',
            href: '/dashboard/settings/security',
            icon: NavAccessSecurityIcon,
          },
          { label: 'Integrations', href: '/dashboard/settings/integrations', icon: NavFeedsIcon },
        ],
      },
    ],
  },
]

function matches(href: string, pathname: string): boolean {
  if (href === '/dashboard') return pathname === '/dashboard'
  return pathname === href || pathname.startsWith(`${href}/`)
}

/**
 * The nav entry for the current URL: the longest matching href, so
 * /dashboard/billing/transactions highlights "Transactions", not "Billing summary".
 */
export function activeNav(pathname: string): { sectionId: string; href: string } | null {
  let best: { sectionId: string; href: string } | null = null
  const entries = NAV_SECTIONS.flatMap(section =>
    section.groups.flatMap(group =>
      group.items.map(item => ({ sectionId: section.id, href: item.href })),
    ),
  )
  for (const entry of entries) {
    if (matches(entry.href, pathname) && (!best || entry.href.length > best.href.length)) {
      best = entry
    }
  }
  return best
}

/** Where clicking a section's rail icon goes: its first page. */
export function sectionHome(sectionId: string): string {
  if (sectionId === ASSISTANT_SECTION) return ASSISTANT_HOME
  const section = NAV_SECTIONS.find(s => s.id === sectionId) ?? NAV_SECTIONS[0]
  return section?.groups[0]?.items[0]?.href ?? '/dashboard'
}
