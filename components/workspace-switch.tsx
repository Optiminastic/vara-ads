import { ORIGINS, PORTAL_HOME, PORTAL_LABEL, type Portal } from '@/lib/hosts'

interface WorkspaceSwitchProps {
  to: Portal
}

/**
 * Top-bar link to the other app. Apps have independent sessions, so this is a
 * plain link: if this browser is already signed in to that app, its dashboard
 * opens; otherwise that app's own sign-in is required (nothing is carried over).
 */
export function WorkspaceSwitch({ to }: WorkspaceSwitchProps): React.JSX.Element {
  return (
    <a
      href={`${ORIGINS[to]}${PORTAL_HOME[to]}`}
      title={`Go to your ${PORTAL_LABEL[to]} workspace (separate sign-in)`}
      className="flex items-center gap-1.5 rounded-md border border-[rgba(55,50,47,0.12)] bg-white px-2 py-1 text-[11px] font-medium text-[#37322F] transition-colors hover:border-[rgba(55,50,47,0.32)] active:translate-y-px max-md:min-h-11"
    >
      <span aria-hidden>⇄</span>
      Switch to {to.toUpperCase()}
    </a>
  )
}
