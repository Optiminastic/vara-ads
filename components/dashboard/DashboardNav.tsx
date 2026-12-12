'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { ChevronLeftIcon } from '@/icons'

import { NAV_SECTIONS, activeNav } from './navSections'
import type { NavGroup, NavItem, NavSection } from './navSections'

interface Props {
  sectionId: string
  onToggle: () => void
}

function findSection(sectionId: string): NavSection {
  const found = NAV_SECTIONS.find(s => s.id === sectionId) ?? NAV_SECTIONS[0]
  if (!found) throw new Error('NAV_SECTIONS is empty')
  return found
}

interface NavLinkItemProps {
  item: NavItem
  active: boolean
}

function NavLinkItem({ item, active }: NavLinkItemProps): React.JSX.Element {
  const Icon = item.icon
  return (
    <Link
      href={item.href}
      className={`mx-1.5 flex items-center gap-2 rounded-md px-3 py-1.5 text-[12px] transition-colors max-md:min-h-11 ${
        active
          ? 'bg-[rgba(55,50,47,0.08)] font-medium text-[#37322F]'
          : 'text-[#37322F]/70 hover:bg-[rgba(55,50,47,0.05)] hover:text-[#37322F]'
      }`}
    >
      <Icon className="size-3.5 shrink-0 opacity-70" />
      {item.label}
    </Link>
  )
}

interface NavGroupBlockProps {
  group: NavGroup
  index: number
  activeHref: string | undefined
}

function NavGroupBlock({ group, index, activeHref }: NavGroupBlockProps): React.JSX.Element {
  return (
    <div className={index > 0 ? 'mt-2' : ''}>
      {group.label && (
        <p className="px-3 pb-0.5 text-[9px] font-semibold tracking-[0.12em] text-[#37322F]/40 uppercase">
          {group.label}
        </p>
      )}
      {group.items.map(item => (
        <NavLinkItem key={item.label} item={item} active={item.href === activeHref} />
      ))}
    </div>
  )
}

export function DashboardNav({ sectionId, onToggle }: Props): React.JSX.Element {
  const pathname = usePathname()
  const section = findSection(sectionId)
  const activeHref = activeNav(pathname)?.href

  return (
    <div className="flex h-full w-44 flex-col overflow-hidden">
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-[rgba(55,50,47,0.08)] px-3">
        <span className="text-[10px] font-semibold tracking-[0.12em] text-[#37322F] uppercase">
          {section.label}
        </span>
        <button
          type="button"
          onClick={onToggle}
          className="flex h-5 w-5 items-center justify-center rounded text-[#37322F]/70 transition-colors hover:bg-[rgba(55,50,47,0.08)] hover:text-[#37322F] max-md:h-11 max-md:w-11"
          aria-label="Close navigation panel"
          title="Close panel"
        >
          <ChevronLeftIcon className="size-3" aria-hidden />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto py-1.5">
        {section.groups.map((group, gi) => (
          <NavGroupBlock key={gi} group={group} index={gi} activeHref={activeHref} />
        ))}
      </div>
    </div>
  )
}
