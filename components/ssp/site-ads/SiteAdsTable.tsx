'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { Input } from '@/components/ui/input'
import { FilePenIcon, SearchIcon } from '@/icons'

import type { SiteAdsRow } from './types'

interface SiteAdsTableProps {
  sites: SiteAdsRow[]
}

interface DotProps {
  on: boolean
  text: string
}

function Dot({ on, text }: DotProps): React.JSX.Element {
  return (
    <span className={`text-[12px] ${on ? 'text-[#15803D]' : 'text-muted-foreground'}`}>
      ● {text}
    </span>
  )
}

interface SiteRowProps {
  site: SiteAdsRow
}

function SiteRow({ site: s }: SiteRowProps): React.JSX.Element {
  const router = useRouter()
  return (
    <li
      tabIndex={0}
      onClick={() => router.push(`/dashboard/ads/sites/${s.id}`)}
      onKeyDown={e => {
        if (e.key === 'Enter') router.push(`/dashboard/ads/sites/${s.id}`)
      }}
      className="grid cursor-pointer grid-cols-[1fr_120px_120px_40px] items-center gap-3 px-4 py-3 hover:bg-[#F7F5F3]/70"
    >
      <span className="truncate text-[13px] text-[#37322F]">{s.domain}</span>
      <Dot on={s.codeVerified} text={s.codeVerified ? 'Verified' : 'Not added'} />
      <Dot on={s.autoAds} text={s.autoAds ? `ON · ${s.formats.length}` : 'OFF'} />
      <Link
        href={`/dashboard/ads/sites/${s.id}`}
        aria-label={`Edit ads for ${s.domain}`}
        onClick={e => e.stopPropagation()}
        className="flex size-8 items-center justify-center rounded-md hover:bg-[#F0ECE6]"
      >
        <FilePenIcon className="size-4" />
      </Link>
    </li>
  )
}

/** "Your sites" on the By site tab; a row opens that site's ad preview. */
export function SiteAdsTable({ sites }: SiteAdsTableProps): React.JSX.Element {
  const [query, setQuery] = useState('')
  const shown = sites.filter(s => s.domain.includes(query.trim().toLowerCase()))
  return (
    <div className="overflow-hidden rounded-xl border border-[rgba(55,50,47,0.12)] bg-white">
      <div className="flex items-center gap-2 border-b border-[rgba(55,50,47,0.1)] bg-[#F7F5F3] px-4 py-2">
        <SearchIcon className="text-muted-foreground size-4" />
        <Input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search by site name"
          aria-label="Search by site name"
          className="h-8 border-0 bg-transparent px-1 text-[13px] shadow-none focus-visible:ring-0"
        />
      </div>
      <div className="grid grid-cols-[1fr_120px_120px_40px] gap-3 border-b border-[rgba(55,50,47,0.1)] px-4 py-2.5 text-[11px] font-medium text-[#37322F]">
        <span>Name</span>
        <span>Varaads code</span>
        <span>Auto ads</span>
        <span />
      </div>
      {shown.length === 0 && (
        <p className="text-muted-foreground px-4 py-8 text-center text-[12px]">
          {sites.length ? 'No sites match your search.' : 'Add a site on the Sites page first.'}
        </p>
      )}
      <ul className="divide-y divide-[rgba(55,50,47,0.08)]">
        {shown.map(s => (
          <SiteRow key={s.id} site={s} />
        ))}
      </ul>
    </div>
  )
}
