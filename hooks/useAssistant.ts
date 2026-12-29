'use client'

import { useRouter } from 'next/navigation'

import { type UseQueryResult, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  type AssistantChat,
  type AssistantMessage,
  type AssistantThread,
  addAssistantMessage,
  createAssistantChat,
  getAssistantChat,
  listAssistantChats,
} from '@/services/assistant'

// The dashboard's query cache is keyed by ad account (see dashboard layout),
// so these keys never mix chats of two accounts.
export const ASSISTANT_CHATS_KEY = ['assistant', 'chats'] as const
const threadKey = (id: string): readonly string[] => ['assistant', 'chat', id]

export function useAssistantChats(): UseQueryResult<AssistantChat[]> {
  return useQuery({ queryKey: ASSISTANT_CHATS_KEY, queryFn: listAssistantChats })
}

export function useAssistantThread(chatId: string | null): UseQueryResult<AssistantThread> {
  return useQuery({
    queryKey: threadKey(chatId ?? ''),
    queryFn: () => getAssistantChat(chatId ?? ''),
    enabled: chatId !== null,
  })
}

interface SendMessage {
  send: (content: string) => Promise<void>
  sending: boolean
  /** The question being answered, shown until the reply arrives. */
  pending: string | null
  error: string | null
}

function withReply(
  message: AssistantMessage,
  reply: AssistantMessage | null | undefined,
): AssistantMessage[] {
  return reply ? [message, reply] : [message]
}

/** Sends a question: starts a new chat (and opens it) or adds to the open one. */
export function useSendAssistantMessage(chatId: string | null): SendMessage {
  const queryClient = useQueryClient()
  const router = useRouter()
  const mutation = useMutation({
    mutationFn: async (content: string): Promise<void> => {
      if (chatId === null) {
        const created = await createAssistantChat(content)
        queryClient.setQueryData<AssistantThread>(threadKey(created.chat.id), {
          chat: created.chat,
          messages: withReply(created.message, created.reply),
        })
        router.replace(`/dashboard/assistant/${created.chat.id}`)
        return
      }
      const sent = await addAssistantMessage(chatId, content)
      queryClient.setQueryData<AssistantThread>(threadKey(chatId), old =>
        old ? { ...old, messages: [...old.messages, ...withReply(sent.message, sent.reply)] } : old,
      )
      await queryClient.invalidateQueries({ queryKey: threadKey(chatId) })
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ASSISTANT_CHATS_KEY }),
  })
  return {
    send: async content => {
      await mutation.mutateAsync(content)
    },
    sending: mutation.isPending,
    pending: mutation.isPending ? (mutation.variables ?? null) : null,
    error: mutation.error ? mutation.error.message : null,
  }
}
