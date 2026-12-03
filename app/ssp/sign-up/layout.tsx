import type { ReactNode } from "react"
import { SignUpGate } from "@/components/sign-up-gate"

interface LayoutProps {
  children: ReactNode
}

// Signed-in visitors without a SSP account get a one-click confirmation here
// instead of the registration form (see SignUpGate).
export const dynamic = "force-dynamic"

export default function SSPSignUpLayout({ children }: LayoutProps): React.JSX.Element {
  return <SignUpGate portal="ssp">{children}</SignUpGate>
}
