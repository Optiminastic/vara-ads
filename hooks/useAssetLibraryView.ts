'use client'

import { useMemo, useState } from 'react'

import type {
  AssetKind,
  FolderFilter,
  LibraryAsset,
  LibraryFolder,
} from '@/components/assets/types'

interface LibraryInput {
  assets: LibraryAsset[]
  folders: LibraryFolder[]
}

export interface AssetLibraryView {
  folders: LibraryFolder[]
  folder: FolderFilter
  setFolder: (folder: FolderFilter) => void
  addFolder: (folder: LibraryFolder) => void
  kind: AssetKind
  setKind: (kind: AssetKind) => void
  query: string
  setQuery: (query: string) => void
  visible: LibraryAsset[]
  counts: Record<AssetKind, number>
  folderNames: Map<string, string> | null
}

function countKinds(assets: LibraryAsset[]): Record<AssetKind, number> {
  const counts: Record<AssetKind, number> = { image: 0, gif: 0, video: 0 }
  for (const a of assets) counts[a.kind] += 1
  return counts
}

function mergeFolders(serverFolders: LibraryFolder[], created: LibraryFolder[]): LibraryFolder[] {
  const known = new Set(serverFolders.map(f => f.id))
  return [...serverFolders, ...created.filter(f => !known.has(f.id))]
}

function filterVisible(assets: LibraryAsset[], kind: AssetKind, query: string): LibraryAsset[] {
  const q = query.trim().toLowerCase()
  return assets.filter(a => a.kind === kind && (!q || a.name.toLowerCase().includes(q)))
}

/** Folder, tab and search state of the asset library, plus derived lists. */
export function useAssetLibraryView({
  assets,
  folders: serverFolders,
}: LibraryInput): AssetLibraryView {
  const [created, setCreated] = useState<LibraryFolder[]>([])
  const [folder, setFolder] = useState<FolderFilter>(null)
  const [kind, setKind] = useState<AssetKind>('image')
  const [query, setQuery] = useState('')
  const folders = useMemo(() => mergeFolders(serverFolders, created), [serverFolders, created])
  const inFolder = useMemo(
    () => (folder ? assets.filter(a => a.folderId === folder) : assets),
    [assets, folder],
  )
  const visible = useMemo(() => filterVisible(inFolder, kind, query), [inFolder, kind, query])
  const folderNames = useMemo(
    () => (folder ? null : new Map(folders.map(f => [f.id, f.name]))),
    [folder, folders],
  )
  return {
    folders,
    folder: folder && folders.some(f => f.id === folder) ? folder : null,
    setFolder,
    addFolder: f => {
      setCreated(list => [...list, f])
      setFolder(f.id)
    },
    kind,
    setKind,
    query,
    setQuery,
    visible,
    counts: useMemo(() => countKinds(inFolder), [inFolder]),
    folderNames,
  }
}
