import { z } from 'zod'

export type AssetKind = 'image' | 'gif' | 'video'

/** A file asset as the library shows it. */
export interface LibraryAsset {
  id: string
  name: string
  kind: AssetKind
  fileUrl: string
  mime: string | null
  width: number | null
  height: number | null
  bytes: number | null
  folderId: string | null
  createdAt: string
}

export interface LibraryFolder {
  id: string
  name: string
  assetCount: number
}

/** `null` means "All assets". */
export type FolderFilter = string | null

/** Folders (every file in them, now and later) and single files given to a campaign or ad group. */
export const AssetSelectionSchema = z.object({
  folderIds: z.array(z.string().min(1)).max(50),
  assetIds: z.array(z.string().min(1)).max(500),
})
export type AssetSelection = z.infer<typeof AssetSelectionSchema>

export const EMPTY_SELECTION: AssetSelection = { folderIds: [], assetIds: [] }

export interface AssetLibraryData {
  assets: LibraryAsset[]
  folders: LibraryFolder[]
}
