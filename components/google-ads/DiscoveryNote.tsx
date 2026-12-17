interface Props {
  note: string | null | undefined
}

/** Accounts Google listed but wouldn't open (usually not fully set up yet). */
export function DiscoveryNote({ note }: Props): React.JSX.Element | null {
  if (!note) return null
  return (
    <div className="rounded-md border border-[#B45309]/25 bg-[#B45309]/5 px-3 py-2 text-xs text-[#92400E]">
      <p>{note}</p>
      <p className="mt-1">
        Google only opens accounts that are fully set up. Finish setting up the account in Google
        Ads (including billing), or use a Google Ads test account, then press Find accounts.
      </p>
    </div>
  )
}
