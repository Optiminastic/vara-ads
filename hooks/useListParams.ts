'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useRef } from 'react'

interface ListParams {
  get: (name: string, fallback: string) => string
  set: (name: string, value: string) => void
  /** Like `set` for "q", but waits until typing pauses. */
  setSearch: (value: string) => void
}

/** Read and update a list page's URL filters (q, status, sort, ...). */
export function useListParams(): ListParams {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  function set(name: string, value: string): void {
    const next = new URLSearchParams(params.toString())
    if (value && value !== 'all') next.set(name, value)
    else next.delete(name)
    const qs = next.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname)
  }
  function setSearch(value: string): void {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => set('q', value.trim()), 300)
  }
  return { get: (name, fallback) => params.get(name) ?? fallback, set, setSearch }
}
