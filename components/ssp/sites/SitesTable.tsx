'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { toast } from 'sonner'

import { AdCodeDialog } from '@/components/ssp/site-ads/AdCodeDialog'
import { Card } from '@/components/ui/card'
import { removeSite } from '@/services/ssp'

import { RemoveSiteDialog } from './RemoveSiteDialog'
import { SiteDialog } from './SiteDialog'
import { SiteListItem } from './SiteListItem'
import type { SiteListRow, SiteRow } from './types'

interface SitesTableProps {
  sites: SiteListRow[]
}

function useRemoveSite(): {
  target: SiteRow | null
  busy: boolean
  ask: (s: SiteRow | null) => void
  confirm: () => Promise<void>
} {
  const router = useRouter()
  const [target, setTarget] = useState<SiteRow | null>(null)
  const [busy, setBusy] = useState(false)
  const confirm = async (): Promise<void> => {
    if (!target) return
    setBusy(true)
    try {
      await removeSite(target.id)
      toast.success(`${target.domain} removed`)
      setTarget(null)
      router.refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't remove the site")
    } finally {
      setBusy(false)
    }
  }
  return { target, busy, ask: setTarget, confirm }
}

function SitesTableHeader(): React.JSX.Element {
  return (
    <div className="text-muted-foreground grid grid-cols-[1fr_auto_auto_auto_auto] items-center gap-4 border-b border-[rgba(55,50,47,0.12)] bg-white px-4 py-2.5 text-[10px] font-medium tracking-widest uppercase">
      <span>Site</span>
      <span className="w-28">Varaads code</span>
      <span className="w-28">Status</span>
      <span className="hidden w-24 sm:block">Added</span>
      <span className="w-[60px]" />
    </div>
  )
}

function whenClosed(onClose: () => void): (open: boolean) => void {
  return open => {
    if (!open) onClose()
  }
}

/** The publisher's sites with their review status. */
export function SitesTable({ sites }: SitesTableProps): React.JSX.Element {
  const remove = useRemoveSite()
  const [editing, setEditing] = useState<SiteRow | null>(null)
  const [codeFor, setCodeFor] = useState<SiteListRow | null>(null)
  return (
    <Card className="gap-0 overflow-hidden border-[rgba(55,50,47,0.12)] py-0 shadow-[0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-8px_rgba(55,50,47,0.08)]">
      <SitesTableHeader />
      <ul className="divide-y divide-[rgba(55,50,47,0.08)]">
        {sites.map(site => (
          <SiteListItem
            key={site.id}
            site={site}
            onShowCode={() => setCodeFor(site)}
            onEdit={() => setEditing(site)}
            onRemove={() => remove.ask(site)}
          />
        ))}
      </ul>
      <AdCodeDialog
        open={codeFor !== null}
        site={codeFor}
        onOpenChange={whenClosed(() => setCodeFor(null))}
      />
      <SiteDialog
        open={editing !== null}
        site={editing}
        onOpenChange={whenClosed(() => setEditing(null))}
      />
      <RemoveSiteDialog
        domain={remove.target?.domain ?? null}
        busy={remove.busy}
        onCancel={() => remove.ask(null)}
        onConfirm={() => void remove.confirm()}
      />
    </Card>
  )
}
