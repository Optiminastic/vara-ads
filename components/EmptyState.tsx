import Link from 'next/link'

interface Props {
  /** Plural, lower case: "ad groups". */
  noun: string
  /** True when the list is empty only because of search or filters. */
  filtered: boolean
  clearHref: string
  hint: string
  action?: { href: string; label: string }
}

/** The one empty-list design used by every list page (audit #45). */
export function EmptyState({ noun, filtered, clearHref, hint, action }: Props): React.JSX.Element {
  return (
    <div className="flex flex-col items-center gap-2 px-3 py-12 text-center">
      <p className="text-sm font-medium text-[#37322F]">
        {filtered ? `No ${noun} match your filters` : `No ${noun} yet`}
      </p>
      <p className="text-muted-foreground max-w-sm text-xs">
        {filtered ? 'Try a different search, or clear the filters to see everything.' : hint}
      </p>
      {filtered ? (
        <Link
          href={clearHref}
          className="text-xs font-medium text-[#37322F] underline underline-offset-2"
        >
          Clear filters
        </Link>
      ) : (
        action && (
          <Link
            href={action.href}
            className="mt-1 rounded-full bg-[#37322F] px-4 py-1.5 text-xs text-[#FAFAF8] hover:bg-[#2A2520]"
          >
            {action.label}
          </Link>
        )
      )}
    </div>
  )
}
