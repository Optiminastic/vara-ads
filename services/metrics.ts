import { apiFetch } from '@/lib/apiFetch'

// Daily campaign metrics as returned by the backend (money in INR micros).
export interface CampaignMetricRow {
  date: string
  impressions: number
  clicks: number
  conversions: number
  spendMicros: number
}

export async function listMetrics(
  campaignId: string,
  days = 30,
): Promise<{ metrics: CampaignMetricRow[] }> {
  const res = await apiFetch(`/api/campaigns/${campaignId}/metrics?days=${days}`, {
    cache: 'no-store',
  })
  if (!res.ok) throw new Error('Failed to load metrics')
  return res.json()
}
