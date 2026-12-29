'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'

import { ASSISTANT_HOME } from '@/components/dashboard/navSections'
import { useAssistantThread, useSendAssistantMessage } from '@/hooks/useAssistant'
import { AssistantIcon } from '@/icons'
import type { AssistantMessage } from '@/services/assistant'

import { AssistantComposer } from './AssistantComposer'
import { AssistantDataUsed } from './AssistantDataUsed'

interface Props {
  /** null: a new chat, created when the first message is sent. */
  chatId: string | null
  accountName: string
}

function NoReply(): React.JSX.Element {
  return (
    <p className="rounded-md border border-[rgba(55,50,47,0.12)] bg-[#FAFAF8] px-3 py-2 text-[11px] text-[#37322F]/70">
      The assistant didn’t reply to your last message. It may not be switched on yet. Your messages
      are saved in this ad account’s chat history.
    </p>
  )
}

function Thinking({ question }: { question: string }): React.JSX.Element {
  return (
    <>
      <li className="flex justify-end">
        <div className="max-w-[80%] rounded-lg bg-[#37322F] px-3 py-2 text-[13px] break-words whitespace-pre-wrap text-[#FAFAF8]">
          {question}
        </div>
      </li>
      <li className="flex justify-start" role="status">
        <div className="rounded-lg border border-[rgba(55,50,47,0.12)] bg-white px-3 py-2 text-[12px] text-[#37322F]/60">
          Looking at your campaign data…
        </div>
      </li>
    </>
  )
}

function Bubble({ message }: { message: AssistantMessage }): React.JSX.Element {
  const mine = message.role === 'user'
  return (
    <li className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] rounded-lg px-3 py-2 text-[13px] break-words whitespace-pre-wrap ${
          mine
            ? 'bg-[#37322F] text-[#FAFAF8]'
            : 'border border-[rgba(55,50,47,0.12)] bg-white text-[#37322F]'
        }`}
      >
        {message.content}
        {mine ? null : <AssistantDataUsed calls={message.toolCalls ?? []} />}
        <time
          dateTime={message.createdAt}
          className={`mt-1 block text-[10px] ${mine ? 'text-[#FAFAF8]/60' : 'text-[#37322F]/50'}`}
        >
          {new Date(message.createdAt).toLocaleString(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
          })}
        </time>
      </div>
    </li>
  )
}

function Welcome({ accountName }: { accountName: string }): React.JSX.Element {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
      <AssistantIcon className="size-8 text-[#37322F]" aria-hidden />
      <h2 className="text-[15px] font-medium text-[#37322F]">How can I help?</h2>
      <p className="max-w-sm text-[12px] text-[#37322F]/60">
        Chats you start here are kept in the {accountName} account only.
      </p>
    </div>
  )
}

function Missing(): React.JSX.Element {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center text-[12px] text-[#37322F]/70">
      <p>This chat isn’t in the ad account you’re using now.</p>
      <Link href={ASSISTANT_HOME} className="underline underline-offset-2">
        Start a new chat
      </Link>
    </div>
  )
}

interface MessagesProps {
  items: AssistantMessage[]
  pending: string | null
}

function Messages({ items, pending }: MessagesProps): React.JSX.Element {
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' })
  }, [items.length, pending])
  const unanswered = pending === null && items.at(-1)?.role === 'user'
  return (
    <div className="flex flex-col gap-2">
      <ol className="flex flex-col gap-2" aria-label="Messages">
        {items.map(m => (
          <Bubble key={m.id} message={m} />
        ))}
        {pending === null ? null : <Thinking question={pending} />}
      </ol>
      {unanswered ? <NoReply /> : null}
      <div ref={end} />
    </div>
  )
}

interface BodyProps extends Props {
  pending: string | null
}

function Body({ chatId, accountName, pending }: BodyProps): React.JSX.Element {
  const thread = useAssistantThread(chatId)
  if (chatId === null) {
    return pending === null ? (
      <Welcome accountName={accountName} />
    ) : (
      <Messages items={[]} pending={pending} />
    )
  }
  if (thread.isPending) return <p className="text-[12px] text-[#37322F]/50">Loading chat…</p>
  if (thread.isError) return <Missing />
  return <Messages items={thread.data.messages} pending={pending} />
}

/** One assistant chat (or a new one): messages above, message box below. */
export function AssistantChatView({ chatId, accountName }: Props): React.JSX.Element {
  const { send, sending, pending, error } = useSendAssistantMessage(chatId)
  return (
    <div className="mx-auto flex h-full w-full max-w-3xl flex-col gap-3 px-4 py-4">
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <Body chatId={chatId} accountName={accountName} pending={pending} />
      </div>
      <AssistantComposer sending={sending} error={error} onSend={send} />
    </div>
  )
}
