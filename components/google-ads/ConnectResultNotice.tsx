import type { ConnectResult } from './types'

const MESSAGES: Record<ConnectResult, { text: string; good: boolean }> = {
  connected: {
    text: 'Google Ads connected. Switch on the accounts you want to import.',
    good: true,
  },
  denied: {
    text: 'Google Ads wasn’t connected: access was declined on Google’s screen.',
    good: false,
  },
  expired: { text: 'That sign-in link expired or was already used. Connect again.', good: false },
  'missing-scope': {
    text: 'Google Ads wasn’t connected: tick “See, edit, create and delete your Google Ads” on Google’s screen.',
    good: false,
  },
  error: { text: 'Google Ads couldn’t be connected. Try again in a minute.', good: false },
}

export function isConnectResult(v: string | undefined): v is ConnectResult {
  return v !== undefined && v in MESSAGES
}

/** The result of returning from Google's consent screen. */
export function ConnectResultNotice({ result }: { result: ConnectResult }): React.JSX.Element {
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
