import {
  CampaignsIcon,
  AssetsIcon,
  GearIcon,
  ReceiptIcon,
  NavOverviewIcon,
  NavCampaignsItemIcon,
  NavAdGroupsIcon,
  NavAdsIcon,
  NavAssetsItemIcon,
  NavAudiencesItemIcon,
  NavBillingSummaryIcon,
  NavTransactionsIcon,
  NavAccountSettingsIcon,
  NavAccessSecurityIcon,
} from "@/icons"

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

/** Every DSP sidebar entry. Each href is a real page under /dashboard. */
export const NAV_SECTIONS: NavSection[] = [
  {
    id: "campaigns",
    label: "Campaigns",
    icon: CampaignsIcon,
    groups: [
      { items: [{ label: "Overview", href: "/dashboard", icon: NavOverviewIcon }] },
      {
        label: "Campaigns",
        items: [
          { label: "Campaigns", href: "/dashboard/campaigns", icon: NavCampaignsItemIcon },
          { label: "Ad groups", href: "/dashboard/ad-groups", icon: NavAdGroupsIcon },
          { label: "Audiences", href: "/dashboard/audiences", icon: NavAudiencesItemIcon },
          { label: "Ads", href: "/dashboard/ads", icon: NavAdsIcon },
        ],
      },
    ],
  },
  {
    id: "assets",
    label: "Assets",
    icon: AssetsIcon,
    groups: [{ items: [{ label: "Assets", href: "/dashboard/assets", icon: NavAssetsItemIcon }] }],
  },
  {
    id: "billing",
    label: "Billing",
    icon: ReceiptIcon,
    groups: [
      {
        items: [
          { label: "Billing summary", href: "/dashboard/billing", icon: NavBillingSummaryIcon },
          { label: "Transactions", href: "/dashboard/billing/transactions", icon: NavTransactionsIcon },
        ],
      },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    icon: GearIcon,
    groups: [
      {
        label: "Admin",
        items: [
          { label: "Account settings", href: "/dashboard/settings", icon: NavAccountSettingsIcon },
          { label: "Access & security", href: "/dashboard/settings/security", icon: NavAccessSecurityIcon },
        ],
      },
    ],
  },
]

function matches(href: string, pathname: string): boolean {
  if (href === "/dashboard") return pathname === "/dashboard"
  return pathname === href || pathname.startsWith(`${href}/`)
}

/**
 * The nav entry for the current URL: the longest matching href, so
 * /dashboard/billing/transactions highlights "Transactions", not "Billing summary".
 */
export function activeNav(pathname: string): { sectionId: string; href: string } | null {
  let best: { sectionId: string; href: string } | null = null
  for (const section of NAV_SECTIONS) {
    for (const group of section.groups) {
      for (const item of group.items) {
        if (matches(item.href, pathname) && (!best || item.href.length > best.href.length)) {
          best = { sectionId: section.id, href: item.href }
        }
      }
    }
  }
  return best
}

/** Where clicking a section's rail icon goes: its first page. */
export function sectionHome(sectionId: string): string {
  const section = NAV_SECTIONS.find((s) => s.id === sectionId) ?? NAV_SECTIONS[0]
  return section?.groups[0]?.items[0]?.href ?? "/dashboard"
}
