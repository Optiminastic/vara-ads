'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { useQuery } from '@tanstack/react-query'

import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { type SearchOption, searchOptions } from '@/lib/searchOptions'
import { searchWorkspace } from '@/services/search'

export interface HeaderSearch {
  term: string
  setTerm: (v: string) => void
  open: boolean
  setOpen: (v: boolean) => void
  options: SearchOption[]
  active: number
  loading: boolean
  ready: boolean
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void
  choose: (o: SearchOption) => void
}

function nextIndex(current: number, key: string, count: number): number {
  if (count === 0) return -1
  if (key === 'ArrowDown') return (current + 1) % count
  return current <= 0 ? count - 1 : current - 1
}

interface Results {
  options: SearchOption[]
  loading: boolean
  ready: boolean
}

/** Results for what's typed, fetched 200ms after typing stops. */
function useSearchResults(term: string): Results {
  const q = useDebouncedValue(term.trim(), 200)
  const { data, isFetching } = useQuery({
    queryKey: ['header-search', q],
    queryFn: ({ signal }) => searchWorkspace(q, signal),
    enabled: q.length > 0,
    staleTime: 30_000,
  })
  const ready = Boolean(q) && q === term.trim() && !isFetching && data !== undefined
  return { options: q ? searchOptions(data) : [], loading: isFetching, ready }
}

interface KeyActions {
  count: number
  setActive: (update: (i: number) => number) => void
  setOpen: (open: boolean) => void
  submit: () => void
}

/** Arrows move through results, Escape closes the list, Enter opens or searches. */
function handleSearchKey(e: React.KeyboardEvent<HTMLInputElement>, a: KeyActions): void {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    a.setOpen(true)
    a.setActive(i => nextIndex(i, e.key, a.count))
  } else if (e.key === 'Escape') {
    a.setOpen(false)
  } else if (e.key === 'Enter') {
    e.preventDefault()
    a.submit()
  }
}

/** State and keyboard handling for the header search box (audit #36). */
export function useHeaderSearch(): HeaderSearch {
  const router = useRouter()
  const [term, setTermRaw] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const { options, loading, ready } = useSearchResults(term)

  function setTerm(v: string): void {
    setTermRaw(v)
    setActive(-1)
    setOpen(true)
  }
  function choose(o: SearchOption): void {
    setOpen(false)
    setTermRaw('')
    router.push(o.href)
  }
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void =>
    handleSearchKey(e, { count: options.length, setActive, setOpen, submit })
  // Enter on a highlighted result opens it; otherwise the full campaign list, filtered.
  function submit(): void {
    const picked = options[active]
    if (picked) choose(picked)
    else if (term.trim()) router.push(`/dashboard/campaigns?q=${encodeURIComponent(term.trim())}`)
    setOpen(false)
  }
  return {
    term,
    setTerm,
    open,
    setOpen,
    options,
    active,
    loading,
    ready,
    onKeyDown,
    choose,
  }
}
