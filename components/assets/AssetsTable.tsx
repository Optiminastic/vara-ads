import type { AssetStatus, AssetType } from "@prisma/client"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { NavAssetsItemIcon } from "@/icons"

export interface AssetRow {
  id: string
  type: AssetType
  status: AssetStatus
  textValue: string | null
  fileUrl: string | null
  width: number | null
  height: number | null
  usedInAds: number
  createdAt: string
}

interface AssetsTableProps {
  assets: AssetRow[]
}

const TYPE_LABEL: Record<AssetType, string> = {
  IMAGE: "Image",
  VIDEO: "Video",
  HEADLINE: "Headline",
  LONG_HEADLINE: "Long headline",
  DESCRIPTION: "Description",
  LOGO: "Logo",
  HTML_BUNDLE: "HTML5 bundle",
  CALL_TO_ACTION: "Call to action",
  CLICK_URL: "Click URL",
  PRODUCT_FEED_ITEM: "Feed item",
}

const STATUS_STYLE: Record<AssetStatus, string> = {
  PENDING_REVIEW: "bg-[#FFF7E0] text-[#A16207]",
  APPROVED: "bg-[#E8F5E9] text-[#15803D]",
  REJECTED: "bg-[#FDECEC] text-[#B91C1C]",
  ARCHIVED: "bg-[#F0ECE6] text-[#37322F]/60",
}

function preview(asset: AssetRow): string {
  if (asset.textValue) return asset.textValue
  const size = asset.width && asset.height ? ` · ${asset.width}×${asset.height}` : ""
  const file = asset.fileUrl ? asset.fileUrl.split("/").pop() ?? asset.fileUrl : "—"
  return `${file}${size}`
}

/** Read-only library of the advertiser's creative assets. */
export function AssetsTable({ assets }: AssetsTableProps): React.JSX.Element {
  if (assets.length === 0) {
    return (
      <Card className="flex flex-col items-center gap-2 py-12 text-center border-[rgba(55,50,47,0.12)]">
        <NavAssetsItemIcon className="size-5 opacity-50" />
        <p className="text-[13px] font-medium text-[#37322F]">No assets yet</p>
        <p className="text-[11px] text-muted-foreground">Headlines, images and videos you add to ads appear here.</p>
      </Card>
    )
  }
  return (
    <Card className="py-0 gap-0 overflow-hidden border-[rgba(55,50,47,0.12)]">
      <table className="w-full text-[12px]">
        <thead className="bg-[#FAFAF9] text-[10px] uppercase tracking-widest text-muted-foreground">
          <tr>
            <th className="px-4 py-2 text-left font-medium">Asset</th>
            <th className="px-4 py-2 text-left font-medium">Type</th>
            <th className="px-4 py-2 text-left font-medium">Status</th>
            <th className="px-4 py-2 text-right font-medium">Used in ads</th>
            <th className="px-4 py-2 text-right font-medium">Added</th>
          </tr>
        </thead>
        <tbody>
          {assets.map((a) => (
            <tr key={a.id} className="border-t border-[rgba(55,50,47,0.08)]">
              <td className="px-4 py-2.5 max-w-[360px] truncate text-[#37322F]" title={preview(a)}>
                {preview(a)}
              </td>
              <td className="px-4 py-2.5 text-[#37322F]/70">{TYPE_LABEL[a.type]}</td>
              <td className="px-4 py-2.5">
                <Badge className={`h-5 px-2 text-[10px] border-0 ${STATUS_STYLE[a.status]}`}>
                  {a.status.replace("_", " ").toLowerCase()}
                </Badge>
              </td>
              <td className="px-4 py-2.5 text-right tabular-nums">{a.usedInAds}</td>
              <td className="px-4 py-2.5 text-right text-muted-foreground">
                {new Date(a.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}
