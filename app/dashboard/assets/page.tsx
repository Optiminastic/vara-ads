import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { AssetLibrary } from '@/components/assets/AssetLibrary'
import { requireAdvertiser } from '@/lib/advertiser'
import { loadAssetLibrary } from '@/lib/assetLibraryData'
import { getCachedSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Assets' }

export default async function AssetsPage(): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect('/dsp/sign-in')
  const advertiser = await requireAdvertiser(session.user.id)
  const { assets, folders } = await loadAssetLibrary(advertiser.id)
  return <AssetLibrary assets={assets} folders={folders} />
}
