import type { AssetSelection, LibraryAsset } from '@/components/assets/types'

/** Distinct files a selection covers: every file in chosen folders plus chosen files. */
export function selectedFiles(selection: AssetSelection, assets: LibraryAsset[]): LibraryAsset[] {
  const folders = new Set(selection.folderIds)
  const files = new Set(selection.assetIds)
  return assets.filter(a => files.has(a.id) || (a.folderId !== null && folders.has(a.folderId)))
}

export function toggleId(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]
}

export function isEmptySelection(selection: AssetSelection): boolean {
  return selection.folderIds.length === 0 && selection.assetIds.length === 0
}

/** Drops ids that are no longer in the library (deleted files or folders). */
export function pruneSelection(
  selection: AssetSelection,
  known: { assets: LibraryAsset[]; folderIds: Set<string> },
): AssetSelection {
  const fileIds = new Set(known.assets.map(a => a.id))
  return {
    folderIds: selection.folderIds.filter(id => known.folderIds.has(id)),
    assetIds: selection.assetIds.filter(id => fileIds.has(id)),
  }
}

export function sameSelection(a: AssetSelection, b: AssetSelection): boolean {
  const key = (s: AssetSelection): string =>
    `${[...s.folderIds].sort().join(',')}|${[...s.assetIds].sort().join(',')}`
  return key(a) === key(b)
}
