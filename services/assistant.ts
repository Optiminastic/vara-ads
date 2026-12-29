import { z } from 'zod'

import { apiFetch } from '@/lib/apiFetch'

const ChatSchema = z.object({ id: z.string(), title: z.string(), updatedAt: z.string() })
/** One lookup an assistant reply was based on. */
const ToolCallSchema = z.object({
  name: z.string(),
  input: z.unknown(),
  result: z.unknown().optional(),
  error: z.string().optional(),
})
const MessageSchema = z.object({
  id: z.string(),
  role: z.enum(['user', 'assistant']),
  content: z.string(),
  createdAt: z.string(),
  toolCalls: z.array(ToolCallSchema).nullish(),
})
const ListSchema = z.object({ chats: z.array(ChatSchema) })
const ChatResponse = z.object({ chat: ChatSchema, messages: z.array(MessageSchema) })
// reply is null when the assistant isn't set up on the server.
const CreatedResponse = z.object({
  chat: ChatSchema,
  message: MessageSchema,
  reply: MessageSchema.nullish(),
})
const MessageResponse = z.object({ message: MessageSchema, reply: MessageSchema.nullish() })

export type AssistantChat = z.infer<typeof ChatSchema>
export type AssistantMessage = z.infer<typeof MessageSchema>
export type AssistantThread = z.infer<typeof ChatResponse>
export type AssistantToolCall = z.infer<typeof ToolCallSchema>
export type CreatedChat = z.infer<typeof CreatedResponse>
export type SentMessage = z.infer<typeof MessageResponse>

/** Longest message the backend accepts. */
export const MAX_MESSAGE_CHARS = 4000

async function bodyOrThrow(res: Response): Promise<unknown> {
  const body: unknown = await res.json().catch(() => ({}))
  if (!res.ok) {
    const parsed = z.object({ error: z.string() }).safeParse(body)
    throw new Error(parsed.success ? parsed.data.error : `Request failed: ${res.status}`)
  }
  return body
}

function post(url: string, content: string): Promise<Response> {
  return apiFetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  })
}

/** This user's chats in the current ad account, newest first. */
export async function listAssistantChats(): Promise<AssistantChat[]> {
  const res = await apiFetch('/api/assistant/chats', { cache: 'no-store' })
  return ListSchema.parse(await bodyOrThrow(res)).chats
}

export async function getAssistantChat(id: string): Promise<AssistantThread> {
  const res = await apiFetch(`/api/assistant/chats/${encodeURIComponent(id)}`, {
    cache: 'no-store',
  })
  return ChatResponse.parse(await bodyOrThrow(res))
}

/** Starts a chat in the current ad account with its first question, and its reply. */
export async function createAssistantChat(content: string): Promise<CreatedChat> {
  return CreatedResponse.parse(await bodyOrThrow(await post('/api/assistant/chats', content)))
}

/** Adds a question to a chat; the reply comes back in the same response. */
export async function addAssistantMessage(chatId: string, content: string): Promise<SentMessage> {
  const url = `/api/assistant/chats/${encodeURIComponent(chatId)}/messages`
  return MessageResponse.parse(await bodyOrThrow(await post(url, content)))
}
