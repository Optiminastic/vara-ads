'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import type { Advertiser, User } from '@prisma/client'

import { DashboardNav } from '@/components/dashboard/DashboardNav'
import { IconRail } from '@/components/dashboard/IconRail'
import { activeNav, sectionHome } from '@/components/dashboard/navSections'
import { Input } from '@/components/ui/input'
import { SearchIcon, WalletIcon } from '@/icons'
import { formatInr } from '@/lib/money'
import { logoutApp } from '@/services/auth'

function sectionFor(pathname: string, fallback: string): string {
  return activeNav(pathname)?.sectionId ?? fallback
}

interface Props {
  user: Pick<User, 'id' | 'name' | 'email'>
  advertiser: Pick<Advertiser, 'id' | 'projectName'>
  walletBalanceMicros: number
  children: React.ReactNode
}

interface TopBarProps {
  walletBalanceMicros: number
}

function TopBar({ walletBalanceMicros }: TopBarProps): React.JSX.Element {
  return (
    <header className="flex h-11 shrink-0 items-center gap-2 border-b border-[rgba(55,50,47,0.12)] bg-[#F7F5F3] px-3 whitespace-nowrap shadow-[0_1px_0_rgba(255,255,255,0.6)] max-md:h-14">
      <form
        action="/dashboard/campaigns"
        role="search"
        className="relative hidden max-w-sm flex-1 sm:block"
      >
        <SearchIcon className="text-muted-foreground absolute top-1/2 left-2.5 size-3 -translate-y-1/2" />
        <Input
          name="q"
          type="search"
          aria-label="Search campaigns by name"
          placeholder="Search campaigns by name…"
          className="h-7 border-[rgba(55,50,47,0.12)] bg-white pl-7 text-xs focus-visible:border-[rgba(55,50,47,0.32)] focus-visible:ring-[rgba(55,50,47,0.06)]"
        />
      </form>
      <div className="ml-auto flex items-center gap-2">
        <Link
          href="/dashboard/billing"
          title="Ad wallet · INR"
          className="flex items-center gap-1.5 rounded-md border border-[rgba(55,50,47,0.12)] bg-white px-2 py-1 transition-colors hover:border-[rgba(55,50,47,0.32)] hover:bg-[#FFFFFF] active:translate-y-px max-md:min-h-11"
        >
          <WalletIcon className="size-3.5" />
          <span className="text-[11px] font-medium text-[#37322F] tabular-nums">
            {formatInr(walletBalanceMicros)}
          </span>
        </Link>
      </div>
    </header>
  )
}

interface DashboardNavState {
  activeSection: string
  panelOpen: boolean
  closePanel: () => void
  handleSectionClick: (id: string) => void
}

function useDashboardNavState(): DashboardNavState {
  const pathname = usePathname()
  const router = useRouter()
  const [activeSection, setActiveSection] = useState(() => sectionFor(pathname, 'campaigns'))
  // Keep the highlighted section in step with the URL (links, back/forward).
  const [syncedPath, setSyncedPath] = useState(pathname)
  if (pathname !== syncedPath) {
    setSyncedPath(pathname)
    setActiveSection(sectionFor(pathname, activeSection))
  }
  const [panelOpen, setPanelOpen] = useState(true)
  // Phones: the nav panel starts closed and floats over the page instead of
  // squeezing it; it closes again after every navigation.
  useEffect(() => {
    if (window.matchMedia('(max-width: 767px)').matches) setPanelOpen(false)
  }, [pathname])

  const handleSectionClick = (id: string): void => {
    if (id === activeSection && panelOpen) {
      setPanelOpen(false)
      return
    }
    setPanelOpen(true)
    if (id === activeSection) return
    setActiveSection(id)
    router.push(sectionHome(id))
  }

  return { activeSection, panelOpen, closePanel: () => setPanelOpen(false), handleSectionClick }
}

export default function DashboardShell({
  user,
  advertiser: _advertiser,
  walletBalanceMicros,
  children,
}: Props): React.JSX.Element {
  const { activeSection, panelOpen, closePanel, handleSectionClick } = useDashboardNavState()
  const [signingOut, setSigningOut] = useState(false)

  const handleSignOut = async (): Promise<void> => {
    if (signingOut) return
    setSigningOut(true)
    window.location.assign(await logoutApp())
  }

  return (
    <div className="relative flex h-screen overflow-hidden bg-[#F7F5F3]">
      <IconRail
        user={user}
        activeSection={activeSection}
        panelOpen={panelOpen}
        onSectionClick={handleSectionClick}
        onSignOut={() => void handleSignOut()}
      />

      {/* Sliding nav panel */}
      <div
        style={{ width: panelOpen ? '11rem' : 0 }}
        className="shrink-0 overflow-hidden border-r border-[rgba(55,50,47,0.12)] bg-[#F7F5F3] transition-[width] duration-200 ease-in-out max-md:absolute max-md:inset-y-0 max-md:left-12 max-md:z-30"
      >
        <DashboardNav sectionId={activeSection} onToggle={closePanel} />
      </div>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <TopBar walletBalanceMicros={walletBalanceMicros} />
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  )
}
