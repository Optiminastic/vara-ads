import { redirect } from "next/navigation"
import { getCachedSession } from "@/lib/session"
import { prisma } from "@/lib/prisma"
import { requireAdvertiser } from "@/lib/advertiser"
import { PageHeading } from "@/components/dashboard/PageHeading"
import { AssetsTable, type AssetRow } from "@/components/assets/AssetsTable"

export default async function AssetsPage(): Promise<React.JSX.Element> {
  const session = await getCachedSession()
  if (!session) redirect("/dsp/sign-in")
  const advertiser = await requireAdvertiser(session.user.id)

  const assets = await prisma.asset.findMany({
    where: { advertiserId: advertiser.id },
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { _count: { select: { links: true } } },
  })
  const rows: AssetRow[] = assets.map((a) => ({
    id: a.id,
    type: a.type,
    status: a.status,
    textValue: a.textValue,
    fileUrl: a.fileUrl,
    width: a.width,
    height: a.height,
    usedInAds: a._count.links,
    createdAt: a.createdAt.toISOString(),
  }))

  return (
    <div className="flex flex-col gap-3 p-3">
      <PageHeading title="Asset" accent="library" subtitle={`${rows.length} headlines, images, videos and other creative assets.`} />
      <AssetsTable assets={rows} />
    </div>
  )
}
