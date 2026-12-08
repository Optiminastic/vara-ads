import type { AssetLibraryData, AssetSelection } from '@/components/assets/types'
import { assetKind } from '@/lib/assetLibrary'
import { prisma } from '@/lib/prisma'

/** The advertiser's live image/video files and folders, ready for the client. */
export async function loadAssetLibrary(advertiserId: string): Promise<AssetLibraryData> {
  const [files, folderRows] = await Promise.all([
    prisma.asset.findMany({
      where: {
        advertiserId,
        type: { in: ['IMAGE', 'VIDEO'] },
        status: { not: 'ARCHIVED' },
        fileUrl: { not: null },
      },
      orderBy: { createdAt: 'desc' },
      take: 500,
    }),
    prisma.assetFolder.findMany({
      where: { advertiserId },
      orderBy: { name: 'asc' },
      include: { _count: { select: { assets: { where: { status: { not: 'ARCHIVED' } } } } } },
    }),
  ])
  return {
    assets: files.map(a => ({
      id: a.id,
      name: a.name ?? a.fileUrl?.split('/').pop() ?? 'Untitled',
      kind: assetKind(a.type, a.fileMimeType),
      fileUrl: a.fileUrl ?? '',
      mime: a.fileMimeType,
      width: a.width,
      height: a.height,
      bytes: a.fileBytes,
      folderId: a.folderId,
      createdAt: a.createdAt.toISOString(),
    })),
    folders: folderRows.map(f => ({ id: f.id, name: f.name, assetCount: f._count.assets })),
  }
}

export type AssignmentTarget = { campaignId: string } | { adGroupId: string }

/** Folders and files currently assigned to a campaign or ad group. */
export async function loadAssetSelection(target: AssignmentTarget): Promise<AssetSelection> {
  const rows = await prisma.assetAssignment.findMany({
    where: { ...target, OR: [{ assetId: null }, { asset: { status: { not: 'ARCHIVED' } } }] },
    select: { folderId: true, assetId: true },
    orderBy: { createdAt: 'asc' },
  })
  return {
    folderIds: rows.flatMap(r => (r.folderId ? [r.folderId] : [])),
    assetIds: rows.flatMap(r => (r.assetId ? [r.assetId] : [])),
  }
}
