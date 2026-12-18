import type { MetaConnectResult } from './types'

const MESSAGES: Record<MetaConnectResult, { text: string; good: boolean }> = {
  connected: {
    text: 'Meta Ads connected. Switch on the ad accounts you want to import.',
    good: true,
  },
  denied: {
    text: 'Meta Ads wasn’t connected: access was declined on Facebook’s screen.',
    good: false,
  },
  expired: { text: 'That sign-in link expired or was already used. Connect again.', good: false },
  'missing-scope': {
    text: 'Meta Ads wasn’t connected: allow Varaads to read your ads (ads_read) on Facebook’s screen.',
    good: false,
  },
  error: { text: 'Meta Ads couldn’t be connected. Try again in a minute.', good: false },
}

export function isMetaConnectResult(v: string | undefined): v is MetaConnectResult {
  return v !== undefined && v in MESSAGES
}

/** The result of returning from Facebook Login. */
export function MetaConnectResultNotice({
  result,
}: {
  result: MetaConnectResult
}): React.JSX.Element {
  const { text, good } = MESSAGES[result]
  return (
    <p
      role="status"
      className={`rounded-md border px-3 py-2 text-xs ${
        good
          ? 'border-[#15803D]/25 bg-[#15803D]/5 text-[#166534]'
          : 'border-[#B91C1C]/25 bg-[#B91C1C]/5 text-[#991B1B]'
      }`}
    >
      {text}
    </p>
  )
}
