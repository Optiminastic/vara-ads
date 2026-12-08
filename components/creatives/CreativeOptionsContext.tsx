'use client'

import { createContext, useContext } from 'react'

import type { CreativeOption } from './types'

const CreativeOptionsContext = createContext<CreativeOption[]>([])

interface CreativeOptionsProviderProps {
  creatives: CreativeOption[]
  children: React.ReactNode
}

/** Makes the advertiser's existing creatives available to pickers below it. */
export function CreativeOptionsProvider({
  creatives,
  children,
}: CreativeOptionsProviderProps): React.JSX.Element {
  return (
    <CreativeOptionsContext.Provider value={creatives}>{children}</CreativeOptionsContext.Provider>
  )
}

export function useCreativeOptions(): CreativeOption[] {
  return useContext(CreativeOptionsContext)
}
