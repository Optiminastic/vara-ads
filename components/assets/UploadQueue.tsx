import type { UploadItem } from '@/hooks/useAssetUpload'
import { CircleCheckIcon, CircleXmarkIcon, HourglassStartIcon } from '@/icons'
import { formatKb } from '@/lib/assetLibrary'

interface UploadQueueProps {
  items: UploadItem[]
  busy: boolean
  onRemove: (key: string) => void
}

function StatusText({ item }: { item: UploadItem }): React.JSX.Element {
  if (item.status === 'done') {
    return (
      <span className="flex items-center gap-1 text-[10px] text-[#15803D]">
        <CircleCheckIcon className="size-3" />
        Uploaded
      </span>
    )
  }
  if (item.status === 'uploading') {
    return (
      <span className="text-muted-foreground flex items-center gap-1 text-[10px]">
        <HourglassStartIcon className="size-3 animate-pulse" />
        Uploading…
      </span>
    )
  }
  if (item.status === 'error') {
    return <span className="text-[10px] text-[#B91C1C]">{item.error}</span>
  }
  return <span className="text-muted-foreground text-[10px]">Ready</span>
}

/** Files picked in the upload dialog, with per-file progress. */
export function UploadQueue({ items, busy, onRemove }: UploadQueueProps): React.JSX.Element | null {
  if (items.length === 0) return null
  return (
    <ul className="max-h-[180px] divide-y divide-[rgba(55,50,47,0.07)] overflow-y-auto rounded-lg border border-[rgba(55,50,47,0.12)] bg-white">
      {items.map(item => (
        <li key={item.key} className="flex items-center gap-2 px-3 py-2">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] text-[#37322F]" title={item.file.name}>
              {item.file.name}
            </p>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground text-[10px] tabular-nums">
                {formatKb(item.file.size)} KB
              </span>
              <StatusText item={item} />
            </div>
          </div>
          {item.status !== 'uploading' && item.status !== 'done' && (
            <button
              type="button"
              disabled={busy}
              onClick={() => onRemove(item.key)}
              aria-label={`Remove ${item.file.name}`}
              className="text-muted-foreground flex size-5 items-center justify-center rounded-full hover:bg-[rgba(55,50,47,0.08)] disabled:opacity-50"
            >
              <CircleXmarkIcon className="size-3" />
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}
