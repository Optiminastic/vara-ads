import { prisma } from "@/lib/prisma"

export interface DailyPoint {
  date: string
  spendMicros: number
  impressions: number
  clicks: number
  conversions: number
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10)
}

function fillRange(rawRows: DailyPoint[], from: Date, to: Date): DailyPoint[] {
  const map = new Map(rawRows.map((r) => [r.date, r]))
  const out: DailyPoint[] = []
  const cursor = new Date(from)
  cursor.setUTCHours(0, 0, 0, 0)
  const end = new Date(to)
  end.setUTCHours(0, 0, 0, 0)
  while (cursor <= end) {
    const key = isoDate(cursor)
    out.push(
      map.get(key) ?? {
        date: key,
        spendMicros: 0,
        impressions: 0,
        clicks: 0,
        conversions: 0,
      },
    )
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  }
  return out
}

export async function fetchAdvertiserDailySeries(
  advertiserId: string,
  since: Date,
): Promise<DailyPoint[]> {
  const grouped = await prisma.metricDaily.groupBy({
    by: ["date"],
    where: { campaign: { advertiserId }, date: { gte: since } },
    _sum: {
      spendMicros: true,
      impressions: true,
      clicks: true,
      conversions: true,
    },
    orderBy: { date: "asc" },
  })
  const rows: DailyPoint[] = grouped.map((g) => ({
    date: isoDate(g.date),
    spendMicros: Number(g._sum?.spendMicros ?? 0),
    impressions: g._sum?.impressions ?? 0,
    clicks: g._sum?.clicks ?? 0,
    conversions: g._sum?.conversions ?? 0,
  }))
  return fillRange(rows, since, new Date())
}
