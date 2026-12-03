import { cookies } from "next/headers"
import { ChoiceCard, CentralPage } from "@/components/central-page"

// varaads.com/login: choose which platform to sign in to. DSP and SSP have
// independent sessions, so each one is signed in to separately. The app used
// last in this browser is only highlighted (a preference, never a login).
export default async function LoginChooserPage(): Promise<React.JSX.Element> {
  const last = (await cookies()).get("vara_last_portal")?.value
  return (
    <CentralPage eyebrow="Sign in" title="Sign in to Varaads" wide>
      <p className="text-sm text-foreground/60 leading-relaxed mb-6">
        One Varaads account works for both platforms. Each platform has its own sign-in.
      </p>
      <div className="grid sm:grid-cols-2 gap-4">
        <ChoiceCard
          href="/dsp/sign-in"
          label={last === "dsp" ? "Advertiser · DSP · last used" : "Advertiser · DSP"}
          title="Login as Advertiser"
          description="Manage campaigns, budgets and performance."
          highlighted={last === "dsp"}
        />
        <ChoiceCard
          href="/ssp/sign-in"
          label={last === "ssp" ? "Publisher · SSP · last used" : "Publisher · SSP"}
          title="Login as Publisher"
          description="Manage your inventory, earnings and payouts."
          highlighted={last === "ssp"}
        />
      </div>
      <p className="text-center mt-6 text-sm text-foreground/50">
        New to Varaads?{" "}
        <a href="/register" className="text-foreground font-medium underline underline-offset-2">
          Create an account
        </a>
      </p>
    </CentralPage>
  )
}
