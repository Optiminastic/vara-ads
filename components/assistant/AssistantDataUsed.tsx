'use client'

import type { AssistantToolCall } from '@/services/assistant'

const LABELS: Record<string, string> = {
  list_ad_accounts: 'Connected ad accounts',
  list_campaigns: 'Campaigns',
  get_campaign: 'Campaign details',
  daily_metrics: 'Daily results',
  search_terms: 'Search terms (last 30 days)',
  keywords: 'Keywords (last 30 days)',
}

function dates(input: unknown): string {
  if (typeof input !== 'object' || input === null) return ''
  const { start_date: start, end_date: end } = input as Record<string, unknown>
  if (typeof start === 'string' && typeof end === 'string') return ` · ${start} to ${end}`
  return ''
}

function Lookup({ call }: { call: AssistantToolCall }): React.JSX.Element {
  const label = LABELS[call.name] ?? call.name
  const data = call.error ?? JSON.stringify(call.result ?? null, null, 2)
  return (
    <li>
      <details>
        <summary className="cursor-pointer text-[11px] text-[#37322F]/70">
          {label}
          {dates(call.input)}
          {call.error ? ' · not found' : ''}
        </summary>
        <pre className="mt-1 max-h-60 overflow-auto rounded bg-[#FAFAF8] p-2 text-[10px] whitespace-pre-wrap text-[#37322F]/80">
          {data}
        </pre>
      </details>
    </li>
  )
}

/** The data an assistant reply was based on, folded away under the reply. */
export function AssistantDataUsed({
  calls,
}: {
  calls: AssistantToolCall[]
}): React.JSX.Element | null {
  if (calls.length === 0) return null
  return (
    <details className="mt-2 border-t border-[rgba(55,50,47,0.08)] pt-1">
      <summary className="cursor-pointer text-[11px] font-medium text-[#37322F]/70">
        Data used ({calls.length})
      </summary>
      <ul className="mt-1 flex flex-col gap-1">
        {calls.map((c, i) => (
          <Lookup key={`${c.name}-${i}`} call={c} />
        ))}
      </ul>
    </details>
  )
}
