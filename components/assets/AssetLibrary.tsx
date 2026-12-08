'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { PageHeading } from '@/components/dashboard/PageHeading'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { type AssetLibraryView, useAssetLibraryView } from '@/hooks/useAssetLibraryView'
import { InboxArrowDownIcon, NavAssetsItemIcon, SearchIcon } from '@/icons'

import { AssetKindTabs } from './AssetKindTabs'
import { AssetPreviewDialog } from './AssetPreviewDialog'
import { AssetsTable } from './AssetsTable'
import { CreateFolderDialog } from './CreateFolderDialog'
import { DeleteAssetDialog } from './DeleteAssetDialog'
import { FolderPanel } from './FolderPanel'
import { UploadAssetDialog } from './UploadAssetDialog'
import type { LibraryAsset, LibraryFolder } from './types'

interface AssetLibraryProps {
  assets: LibraryAsset[]
  folders: LibraryFolder[]
}

const PRIMARY =
  'h-8 gap-1.5 text-xs rounded-full px-4 bg-[#37322F] text-[#FAFAF8] hover:bg-[#2A2520] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(55,50,47,0.18)]'

function EmptyState({
  view,
  onUpload,
}: {
  view: AssetLibraryView
  onUpload: () => void
}): React.JSX.Element {
  const searching = view.query.trim().length > 0
  return (
    <Card className="flex flex-col items-center gap-2 border-[rgba(55,50,47,0.12)] py-12 text-center">
      <NavAssetsItemIcon className="size-5 opacity-50" />
      <p className="text-[13px] font-medium text-[#37322F]">
        {searching ? 'No matching assets' : 'Nothing here yet'}
      </p>
      <p className="text-muted-foreground text-[11px]">
        {searching ? 'Try another name.' : 'Upload images, GIFs or videos to use them in your ads.'}
      </p>
      {!searching && (
        <Button size="sm" className={`${PRIMARY} mt-1`} onClick={onUpload}>
          <InboxArrowDownIcon className="size-3" />
          Upload asset
        </Button>
      )}
    </Card>
  )
}

function SearchBar({ view }: { view: AssetLibraryView }): React.JSX.Element {
  return (
    <div className="relative max-w-sm">
      <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3 -translate-y-1/2" />
      <Input
        value={view.query}
        onChange={e => view.setQuery(e.target.value)}
        placeholder="Search by name"
        aria-label="Search assets"
        className="h-8 bg-white pl-7 text-xs"
      />
    </div>
  )
}

interface LibraryBodyProps {
  view: AssetLibraryView
  totalCount: number
  onCreateFolder: () => void
  onUpload: () => void
  onPreview: (asset: LibraryAsset) => void
  onDelete: (asset: LibraryAsset) => void
}

function LibraryBody({
  view,
  totalCount,
  onCreateFolder,
  onUpload,
  onPreview,
  onDelete,
}: LibraryBodyProps): React.JSX.Element {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-[230px_1fr]">
      <FolderPanel
        folders={view.folders}
        totalCount={totalCount}
        selected={view.folder}
        onSelect={view.setFolder}
        onCreate={onCreateFolder}
      />
      <div className="flex min-w-0 flex-col gap-3">
        <AssetKindTabs active={view.kind} counts={view.counts} onChange={view.setKind} />
        <SearchBar view={view} />
        {view.visible.length === 0 ? (
          <EmptyState view={view} onUpload={onUpload} />
        ) : (
          <AssetsTable
            assets={view.visible}
            folderNames={view.folderNames}
            onPreview={onPreview}
            onDelete={onDelete}
          />
        )}
      </div>
    </div>
  )
}

interface LibraryDialogState {
  uploadOpen: boolean
  setUploadOpen: (open: boolean) => void
  folderOpen: boolean
  setFolderOpen: (open: boolean) => void
  preview: LibraryAsset | null
  setPreview: (asset: LibraryAsset | null) => void
  removing: LibraryAsset | null
  setRemoving: (asset: LibraryAsset | null) => void
}

function useLibraryDialogs(): LibraryDialogState {
  const [uploadOpen, setUploadOpen] = useState(false)
  const [folderOpen, setFolderOpen] = useState(false)
  const [preview, setPreview] = useState<LibraryAsset | null>(null)
  const [removing, setRemoving] = useState<LibraryAsset | null>(null)
  return {
    uploadOpen,
    setUploadOpen,
    folderOpen,
    setFolderOpen,
    preview,
    setPreview,
    removing,
    setRemoving,
  }
}

interface LibraryDialogsProps {
  view: AssetLibraryView
  dialogs: LibraryDialogState
}

function LibraryDialogs({ view, dialogs }: LibraryDialogsProps): React.JSX.Element {
  const router = useRouter()
  const refresh = (): void => router.refresh()
  const { uploadOpen, setUploadOpen, folderOpen, setFolderOpen } = dialogs
  const { preview, setPreview, removing, setRemoving } = dialogs
  return (
    <>
      <UploadAssetDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        folders={view.folders}
        defaultFolderId={view.folder}
        onNewFolder={() => setFolderOpen(true)}
        onUploaded={refresh}
      />
      <CreateFolderDialog
        open={folderOpen}
        onOpenChange={setFolderOpen}
        onCreated={f => {
          view.addFolder(f)
          refresh()
        }}
      />
      <AssetPreviewDialog asset={preview} onClose={() => setPreview(null)} />
      <DeleteAssetDialog asset={removing} onClose={() => setRemoving(null)} onDeleted={refresh} />
    </>
  )
}

/** Advertiser asset library: folders, type tabs, upload and preview. */
export function AssetLibrary({ assets, folders }: AssetLibraryProps): React.JSX.Element {
  const view = useAssetLibraryView({ assets, folders })
  const dialogs = useLibraryDialogs()
  const { setUploadOpen, setFolderOpen, setPreview, setRemoving } = dialogs
  const total = `${assets.length} file${assets.length === 1 ? '' : 's'} in ${view.folders.length} folder${view.folders.length === 1 ? '' : 's'}.`
  return (
    <div className="flex flex-col gap-3 p-3">
      <PageHeading
        title="Creative"
        accent="assets"
        subtitle={total}
        action={
          <Button size="sm" className={PRIMARY} onClick={() => setUploadOpen(true)}>
            <InboxArrowDownIcon className="size-3" />
            Upload asset
          </Button>
        }
      />
      <LibraryBody
        view={view}
        totalCount={assets.length}
        onCreateFolder={() => setFolderOpen(true)}
        onUpload={() => setUploadOpen(true)}
        onPreview={setPreview}
        onDelete={setRemoving}
      />
      <LibraryDialogs view={view} dialogs={dialogs} />
    </div>
  )
}
