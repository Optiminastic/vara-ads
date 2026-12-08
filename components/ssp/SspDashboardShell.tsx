'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

import type { User } from '@prisma/client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import {
  BellIcon,
  CircleOpenArrowRight,
  FileBanIcon,
  MonitorIcon,
  NavAccountSettingsIcon,
  NavAdsIcon,
  NavOverviewIcon,
  SearchIcon,
  WalletIcon,
} from '@/icons'
import { logoutApp } from '@/services/auth'

const NAV = [
  { href: '/dashboard', icon: NavOverviewIcon, label: 'Home' },
  { href: '/dashboard/ads', icon: NavAdsIcon, label: 'Ads' },
  { href: '/dashboard/sites', icon: MonitorIcon, label: 'Sites' },
  { href: '/dashboard/brand-safety', icon: FileBanIcon, label: 'Brand safety' },
  { href: '/dashboard/payouts', icon: WalletIcon, label: 'Payouts' },
  { href: '/dashboard/account', icon: NavAccountSettingsIcon, label: 'Account' },
] as const

function initials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

interface Props {
  user: Pick<User, 'id' | 'name' | 'email'>
  children: React.ReactNode
}

function SspSidebarBrand(): React.JSX.Element {
  return (
    <SidebarHeader className="border-border h-11 flex-row items-center gap-2 border-b px-3 py-0 shadow-[0_1px_0_rgba(255,255,255,0.6)]">
      <Link href="/dashboard" className="flex min-w-0 items-center gap-2">
        <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] text-[10px] font-bold shadow-[0_0_0_2px_rgba(255,255,255,0.08)_inset]">
          V
        </div>
        <span className="text-foreground truncate text-[13px] font-semibold tracking-tight group-data-[collapsible=icon]:hidden">
          Vara
        </span>
      </Link>
      <Badge
        variant="outline"
        className="border-foreground/[0.16] ml-auto h-4 bg-white/60 px-1.5 text-[9px] font-medium tracking-[0.12em] uppercase group-data-[collapsible=icon]:hidden"
      >
        SSP
      </Badge>
    </SidebarHeader>
  )
}

function SspSidebarNav(): React.JSX.Element {
  const pathname = usePathname()
  const isActive = (href: string): boolean =>
    href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(href)
  return (
    <SidebarContent className="gap-0">
      <SidebarGroup className="py-2">
        <SidebarGroupLabel className="text-muted-foreground/70 mt-2 h-5 text-[9px] tracking-[0.12em] uppercase">
          Workspace
        </SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {NAV.map(item => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  tooltip={item.label}
                  isActive={isActive(item.href)}
                  className="h-7 text-xs"
                >
                  <Link href={item.href}>
                    <item.icon className="size-3.5" />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>
  )
}

interface SspSidebarUserProps {
  user: Props['user']
}

function SspSidebarUser({ user }: SspSidebarUserProps): React.JSX.Element {
  const [signingOut, setSigningOut] = useState(false)

  const handleSignOut = async (): Promise<void> => {
    setSigningOut(true)
    window.location.assign(await logoutApp())
  }

  return (
    <SidebarFooter className="border-border border-t p-2">
      <div className="border-border flex items-center gap-2 rounded-md border bg-white/60 p-1.5 group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0">
        <div className="bg-primary text-primary-foreground flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold shadow-[0_0_0_2px_rgba(255,255,255,0.08)_inset]">
          {initials(user.name || 'U')}
        </div>
        <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
          <p className="text-foreground truncate text-[11px] leading-tight font-medium">
            {user.name}
          </p>
          <p className="text-muted-foreground truncate text-[10px] leading-tight">{user.email}</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="hover:bg-muted h-6 w-6 group-data-[collapsible=icon]:hidden"
          onClick={() => void handleSignOut()}
          disabled={signingOut}
          title="Sign out"
        >
          <CircleOpenArrowRight className="size-3" />
        </Button>
      </div>
    </SidebarFooter>
  )
}

function SspTopBar(): React.JSX.Element {
  return (
    <header className="border-border bg-background/85 sticky top-0 z-20 flex h-11 items-center gap-2 border-b px-3 shadow-[0_1px_0_rgba(255,255,255,0.6)] backdrop-blur-sm">
      <SidebarTrigger className="text-foreground hover:bg-muted size-7" />
      <Separator orientation="vertical" className="bg-border h-4" />
      <div className="relative max-w-sm flex-1">
        <SearchIcon className="text-muted-foreground absolute top-1/2 left-2.5 size-3 -translate-y-1/2" />
        <Input
          placeholder="Search placements, slots, payouts…"
          className="border-border focus-visible:border-ring focus-visible:ring-foreground/[0.06] h-7 bg-white pl-7 text-xs"
        />
      </div>
      <div className="ml-auto" />
      <Button variant="ghost" size="icon" className="hover:bg-muted relative h-7 w-7">
        <BellIcon className="text-foreground size-3.5" />
        <span className="bg-destructive ring-background absolute top-1.5 right-1.5 size-1.5 rounded-full ring-2" />
      </Button>
    </header>
  )
}

export function SspDashboardShell({ user, children }: Props): React.JSX.Element {
  return (
    <SidebarProvider
      style={
        { '--sidebar-width': '13.5rem', '--sidebar-width-icon': '3rem' } as React.CSSProperties
      }
    >
      <Sidebar collapsible="icon" className="border-border border-r">
        <SspSidebarBrand />
        <SspSidebarNav />
        <SspSidebarUser user={user} />
      </Sidebar>

      <SidebarInset className="bg-background">
        <SspTopBar />
        <div className="flex-1">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
