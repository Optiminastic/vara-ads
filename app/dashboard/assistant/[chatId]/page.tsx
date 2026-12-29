import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { AssistantChatView } from '@/components/assistant/AssistantChatView'
import { requireAdvertiser } from '@/lib/advertiser'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Assistant' }

interface Props {
  params: Promise<{ chatId: string }>
}

export default async function AssistantChatPage({ params }: Props): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const [{ chatId }, advertiser] = await Promise.all([params, requireAdvertiser(session.user.id)])
  // Keyed by chat: opening another chat starts with an empty message box.
  return <AssistantChatView key={chatId} chatId={chatId} accountName={advertiser.projectName} />
}
