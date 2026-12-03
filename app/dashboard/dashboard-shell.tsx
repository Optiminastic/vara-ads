"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { logoutApp } from "@/services/auth"
import type { User, Advertiser } from "@prisma/client"
import { BellIcon, SearchIcon, WalletIcon } from "@/icons"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { IconRail } from "@/components/dashboard/IconRail"
import { DashboardNav } from "@/components/dashboard/DashboardNav"
import { activeNav, sectionHome } from "@/components/dashboard/navSections"
import { WorkspaceSwitch } from "@/components/workspace-switch"
import { formatInr } from "@/lib/money"

function sectionFor(pathname: string, fallback: string): string {
  return activeNav(pathname)?.sectionId ?? fallback
}

interface Props {
  user: Pick<User, "id" | "name" | "email">
  advertiser: Pick<Advertiser, "id" | "projectName">
  walletBalanceMicros: number
  children: React.ReactNode
}

export default function DashboardShell({ user, advertiser, walletBalanceMicros, children }: Props): React.JSX.Element {
  const pathname = usePathname()
  const router = useRouter()
  const [activeSection, setActiveSection] = useState(() => sectionFor(pathname, "campaigns"))
  // Keep the highlighted section in step with the URL (links, back/forward).
  const [syncedPath, setSyncedPath] = useState(pathname)
  if (pathname !== syncedPath) {
    setSyncedPath(pathname)
    setActiveSection(sectionFor(pathname, activeSection))
  }
  const [panelOpen, setPanelOpen] = useState(true)
  const [signingOut, setSigningOut] = useState(false)

  const handleSignOut = async (): Promise<void> => {
    if (signingOut) return
    setSigningOut(true)
    window.location.assign(await logoutApp())
  }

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

  return (
    <div className="flex h-screen overflow-hidden bg-[#F7F5F3]">
      <IconRail
        user={user}
        activeSection={activeSection}
        panelOpen={panelOpen}
        onSectionClick={handleSectionClick}
        onSignOut={handleSignOut}
      />

      {/* Sliding nav panel */}
      <div
        style={{ width: panelOpen ? "11rem" : 0 }}
        className="overflow-hidden border-r border-[rgba(55,50,47,0.12)] bg-[#F7F5F3] shrink-0 transition-[width] duration-200 ease-in-out"
      >
        <DashboardNav sectionId={activeSection} onToggle={() => setPanelOpen(false)} />
      </div>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-11 shrink-0 items-center gap-2 border-b border-[rgba(55,50,47,0.12)] bg-[#F7F5F3]/85 backdrop-blur-sm px-3 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
          <div className="relative flex-1 max-w-sm">
            <SearchIcon className="absolute left-2.5 top-1/2 size-3 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search campaigns, ad groups, ads…"
              className="h-7 pl-7 text-xs bg-white border-[rgba(55,50,47,0.12)] focus-visible:border-[rgba(55,50,47,0.32)] focus-visible:ring-[rgba(55,50,47,0.06)]"
            />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <WorkspaceSwitch to="ssp" />
            <Link
              href="/dashboard/billing"
              title="Ad wallet · INR"
              className="flex items-center gap-1.5 rounded-md border border-[rgba(55,50,47,0.12)] bg-white px-2 py-1 transition-colors hover:border-[rgba(55,50,47,0.32)] hover:bg-[#FFFFFF]"
            >
              <WalletIcon className="size-3.5" />
              <span className="text-[11px] font-medium tabular-nums text-[#37322F]">
                {formatInr(walletBalanceMicros)}
              </span>
            </Link>
            <Button variant="ghost" size="icon" className="h-7 w-7 relative hover:bg-[#F0ECE6]">
              <BellIcon className="size-3.5 text-[#37322F]" />
              <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-[#C2410C] ring-2 ring-[#F7F5F3]" />
            </Button>
          </div>
        </header>
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  )
}
