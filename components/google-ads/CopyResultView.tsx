import Link from 'next/link'

import type { CopyResult } from './importedTypes'

function plural(n: number, one: string): string {
  return `${n} ${one}${n === 1 ? '' : 's'}`
}

/** What the copy made, what didn't carry over, and where the draft is. */
export function CopyResultView({ result }: { result: CopyResult }): React.JSX.Element {
  return (
    <div className="flex flex-col gap-3 text-xs">
      <p className="text-[#166534]">
        Draft created with {plural(result.adGroups, 'ad group')} and {plural(result.ads, 'ad')}.
        Check it, then fund and launch it from the campaign page. Its ads go through review like any
        other.
      </p>
      {result.notes.length > 0 && (
        <div>
          <p className="mb-1 font-medium text-[#37322F]">Didn&apos;t carry over exactly</p>
          <ul className="text-muted-foreground max-h-48 list-disc space-y-1 overflow-y-auto pl-4">
            {result.notes.map(n => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      )}
      <Link
        href={`/dashboard/campaigns/${result.campaignId}`}
        className="self-start rounded-full bg-[#37322F] px-3 py-1.5 font-medium text-white"
      >
        Open the draft
      </Link>
    </div>
  )
}
