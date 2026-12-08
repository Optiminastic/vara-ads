'use client'

import { createContext, useContext } from 'react'

import type { AssetLibraryData } from './types'

const AssetLibraryContext = createContext<AssetLibraryData | null>(null)

interface AssetLibraryProviderProps {
  library: AssetLibraryData
  children: React.ReactNode
}

/** Makes the advertiser's asset library available to pickers below it. */
export function AssetLibraryProvider({
  library,
  children,
}: AssetLibraryProviderProps): React.JSX.Element {
  return <AssetLibraryContext.Provider value={library}>{children}</AssetLibraryContext.Provider>
}

export function useAssetLibraryData(): AssetLibraryData {
  return useContext(AssetLibraryContext) ?? { assets: [], folders: [] }
}
