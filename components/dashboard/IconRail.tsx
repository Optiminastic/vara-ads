'use client'

import Image from 'next/image'
import Link from 'next/link'

import type { User } from '@prisma/client'

import { AssistantIcon, ChevronLeftIcon, SignOutIcon } from '@/icons'

import { ASSISTANT_SECTION, NAV_SECTIONS } from './navSections'

function initials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

interface Props {
  user: Pick<User, 'name' | 'email'>
  activeSection: string
  panelOpen: boolean
  onSectionClick: (id: string) => void
  onSignOut: () => void
}

const SMALL_BTN =
  'flex h-7 w-7 items-center justify-center rounded-md text-[#37322F]/70 transition-colors hover:bg-[rgba(55,50,47,0.08)] hover:text-[#37322F] max-md:h-11 max-md:w-11'

/** The Varaads logo, as a link home (audit #46: it used to read "Artboard 1"). */
function RailLogo(): React.JSX.Element {
  return (
    <Link
      href="/dashboard"
      aria-label="Varaads home"
      className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-[rgba(55,50,47,0.06)]"
    >
      <Image
        src="/logo/Artboard%201.png"
        alt=""
        width={80}
        height={80}
        className="h-9 w-9 object-contain"
        priority
      />
    </Link>
  )
}

function sectionButtonClass(active: boolean): string {
  return `relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
    active
      ? 'bg-[rgba(55,50,47,0.12)] text-[#37322F]'
      : 'text-[#37322F]/70 hover:bg-[rgba(55,50,47,0.06)] hover:text-[#37322F]'
  }`
}

function ActiveMark(): React.JSX.Element {
  return (
    <span
      aria-hidden
      className="absolute top-1/2 left-0 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#37322F]"
    />
  )
}

/** Opens the assistant; its panel lists this ad account's AI chats. */
function AssistantButton({
  activeSection,
  onSectionClick,
}: Pick<Props, 'activeSection' | 'onSectionClick'>): React.JSX.Element {
  const active = activeSection === ASSISTANT_SECTION
  return (
    <button
      type="button"
      aria-label="Assistant"
      aria-current={active ? 'true' : undefined}
      title="Assistant"
      onClick={() => onSectionClick(ASSISTANT_SECTION)}
      className={`${sectionButtonClass(active)} mb-1 max-md:h-11 max-md:w-11`}
    >
      <AssistantIcon className="size-4" aria-hidden />
      {active && <ActiveMark />}
    </button>
  )
}

function SectionButtons({
  activeSection,
  onSectionClick,
}: Pick<Props, 'activeSection' | 'onSectionClick'>): React.JSX.Element {
  return (
    <nav
      aria-label="Sections"
      className="flex flex-1 flex-col items-center gap-0.5 overflow-y-auto py-2"
    >
      {NAV_SECTIONS.map(section => {
        const active = activeSection === section.id
        return (
          <button
            key={section.id}
            type="button"
            aria-label={section.label}
            aria-current={active ? 'true' : undefined}
            title={section.label}
            onClick={() => onSectionClick(section.id)}
            className={sectionButtonClass(active)}
          >
            <section.icon className="size-4" aria-hidden />
            {active && <ActiveMark />}
          </button>
        )
      })}
    </nav>
  )
}

function Avatar({ user }: Pick<Props, 'user'>): React.JSX.Element {
  const who = [user.name, user.email].filter(Boolean).join(' · ')
  return (
    <div
      role="img"
      aria-label={`Signed in as ${who}`}
      title={who}
      className="flex h-7 w-7 cursor-default items-center justify-center rounded-full bg-[#37322F] text-[10px] font-semibold text-[#FAFAF8]"
    >
      {initials(user.name ?? 'U')}
    </div>
  )
}

function RailFooter({
  user,
  activeSection,
  panelOpen,
  onSectionClick,
  onSignOut,
}: Props): React.JSX.Element {
  return (
    <div className="flex shrink-0 flex-col items-center gap-0.5 border-t border-[rgba(55,50,47,0.12)] py-2">
      {!panelOpen && (
        <button
          type="button"
          aria-label="Open navigation panel"
          title="Open panel"
          onClick={() => onSectionClick(activeSection)}
          className={SMALL_BTN}
        >
          <ChevronLeftIcon className="size-3.5 rotate-180" aria-hidden />
        </button>
      )}
      <AssistantButton activeSection={activeSection} onSectionClick={onSectionClick} />
      <Avatar user={user} />
      <button
        type="button"
        aria-label="Sign out"
        title="Sign out"
        onClick={onSignOut}
        className={SMALL_BTN}
      >
        <SignOutIcon className="size-3.5" aria-hidden />
      </button>
    </div>
  )
}

export function IconRail(props: Props): React.JSX.Element {
  return (
    <div className="flex h-full w-12 shrink-0 flex-col border-r border-[rgba(55,50,47,0.12)] bg-[#FFFFFF]">
      <div className="flex h-11 shrink-0 items-center justify-center border-b border-[rgba(55,50,47,0.12)]">
        <RailLogo />
      </div>
      <SectionButtons activeSection={props.activeSection} onSectionClick={props.onSectionClick} />
      <RailFooter {...props} />
    </div>
  )
}
