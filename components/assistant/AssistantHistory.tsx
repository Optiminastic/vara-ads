'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { ASSISTANT_HOME } from '@/components/dashboard/navSections'
import { useAssistantChats } from '@/hooks/useAssistant'
import { BoxPlusIcon, ChevronLeftIcon } from '@/icons'
import type { AssistantChat } from '@/services/assistant'

interface Props {
  onClose: () => void
}

const ITEM =
  'mx-1.5 flex items-center gap-2 rounded-md px-3 py-1.5 text-[12px] transition-colors max-md:min-h-11'
const IDLE = 'text-[#37322F]/70 hover:bg-[rgba(55,50,47,0.05)] hover:text-[#37322F]'
const ACTIVE = 'bg-[rgba(55,50,47,0.08)] font-medium text-[#37322F]'

function Header({ onClose }: Props): React.JSX.Element {
  return (
    <div className="flex h-11 shrink-0 items-center justify-between border-b border-[rgba(55,50,47,0.08)] px-3">
      <span className="text-[10px] font-semibold tracking-[0.12em] text-[#37322F] uppercase">
        AI chats
      </span>
      <button
        type="button"
        onClick={onClose}
        className="flex h-5 w-5 items-center justify-center rounded text-[#37322F]/70 transition-colors hover:bg-[rgba(55,50,47,0.08)] hover:text-[#37322F] max-md:h-11 max-md:w-11"
        aria-label="Close navigation panel"
        title="Close panel"
      >
        <ChevronLeftIcon className="size-3" aria-hidden />
      </button>
    </div>
  )
}

function Note({ children }: { children: React.ReactNode }): React.JSX.Element {
  return <p className="px-3 py-2 text-[11px] text-[#37322F]/50">{children}</p>
}

function ChatList({
  chats,
  pathname,
}: {
  chats: AssistantChat[]
  pathname: string
}): React.JSX.Element {
  if (chats.length === 0) return <Note>No chats yet in this account.</Note>
  return (
    <ul>
      {chats.map(chat => {
        const href = `${ASSISTANT_HOME}/${chat.id}`
        return (
          <li key={chat.id}>
            <Link
              href={href}
              title={chat.title}
              aria-current={pathname === href ? 'page' : undefined}
              className={`${ITEM} ${pathname === href ? ACTIVE : IDLE}`}
            >
              <span className="truncate">{chat.title}</span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

/** The assistant's panel: a "New chat" link and this ad account's chat history. */
export function AssistantHistory({ onClose }: Props): React.JSX.Element {
  const pathname = usePathname()
  const { data, isPending, isError } = useAssistantChats()
  return (
    <div className="flex h-full w-44 flex-col overflow-hidden">
      <Header onClose={onClose} />
      <div className="flex-1 overflow-y-auto py-1.5">
        <Link
          href={ASSISTANT_HOME}
          className={`${ITEM} ${pathname === ASSISTANT_HOME ? ACTIVE : IDLE}`}
        >
          <BoxPlusIcon className="size-3.5 shrink-0 opacity-70" aria-hidden />
          New chat
        </Link>
        <p className="mt-2 px-3 pb-0.5 text-[9px] font-semibold tracking-[0.12em] text-[#37322F]/40 uppercase">
          History
        </p>
        {isPending && <Note>Loading chats…</Note>}
        {isError && <Note>Couldn’t load chats. Try again in a moment.</Note>}
        {data && <ChatList chats={data} pathname={pathname} />}
      </div>
    </div>
  )
}
