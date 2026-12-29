import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { AssistantChatView } from '@/components/assistant/AssistantChatView'
import { requireAdvertiser } from '@/lib/advertiser'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Assistant' }

export default async function AssistantPage(): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)
  return <AssistantChatView chatId={null} accountName={advertiser.projectName} />
}
