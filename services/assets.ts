import { z } from 'zod'

import { apiFetch } from '@/lib/apiFetch'
import type { MediaSize } from '@/lib/mediaSize'

const FolderSchema = z.object({ id: z.string(), name: z.string(), assetCount: z.number() })
const FolderResponse = z.object({ folder: FolderSchema })
const UploadResponse = z.object({
  asset: z.object({ id: z.string(), name: z.string().nullable() }),
})

export type CreatedFolder = z.infer<typeof FolderSchema>

async function bodyOrThrow(res: Response): Promise<unknown> {
  const body: unknown = await res.json().catch(() => ({}))
  if (!res.ok) {
    const parsed = z.object({ error: z.string() }).safeParse(body)
    throw new Error(parsed.success ? parsed.data.error : `Request failed: ${res.status}`)
  }
  return body
}

export async function createAssetFolder(name: string): Promise<CreatedFolder> {
  const res = await apiFetch('/api/asset-folders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  })
  return FolderResponse.parse(await bodyOrThrow(res)).folder
}

export interface UploadAssetInput {
  file: File
  /** Empty: the file goes to the library without a folder. */
  folderId: string
  size: MediaSize | null
}

/** Sends the raw file as the request body; metadata goes in the query string. */
export async function uploadAsset({ file, folderId, size }: UploadAssetInput): Promise<string> {
  const params = new URLSearchParams({ name: file.name })
  if (folderId) params.set('folderId', folderId)
  if (size) {
    params.set('width', String(size.width))
    params.set('height', String(size.height))
    if (size.durationMs !== undefined && Number.isFinite(size.durationMs))
      params.set('durationMs', String(size.durationMs))
  }
  const res = await apiFetch(`/api/assets/upload?${params.toString()}`, {
    method: 'POST',
    headers: { 'Content-Type': file.type || 'application/octet-stream' },
    body: file,
  })
  return UploadResponse.parse(await bodyOrThrow(res)).asset.id
}

export async function archiveAsset(id: string): Promise<void> {
  await bodyOrThrow(await apiFetch(`/api/assets/${encodeURIComponent(id)}`, { method: 'DELETE' }))
}

const SelectionResponse = z.object({
  assets: z.object({ folderIds: z.array(z.string()), assetIds: z.array(z.string()) }),
})
export type SavedSelection = z.infer<typeof SelectionResponse>['assets']

export type AssetTarget = { kind: 'campaign'; id: string } | { kind: 'adGroup'; id: string }

/** Replaces the folders/files assigned to a campaign or ad group. */
export async function saveAssetSelection(
  target: AssetTarget,
  selection: SavedSelection,
): Promise<SavedSelection> {
  const base = target.kind === 'campaign' ? '/api/campaigns' : '/api/ad-groups'
  const res = await apiFetch(`${base}/${encodeURIComponent(target.id)}/assets`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(selection),
  })
  return SelectionResponse.parse(await bodyOrThrow(res)).assets
}
