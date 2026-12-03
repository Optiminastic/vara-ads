import { ChoiceCard, CentralPage } from "@/components/central-page"

// varaads.com/register: choose which platform to register for.
export default function RegisterChooserPage(): React.JSX.Element {
  return (
    <CentralPage eyebrow="Create account" title="Join Varaads" wide>
      <p className="text-sm text-foreground/60 leading-relaxed mb-6">
        Already use Varaads on one platform? Sign in and you can add the other to the same account.
      </p>
      <div className="grid sm:grid-cols-2 gap-4">
        <ChoiceCard
          href="/dsp/sign-up"
          label="Advertiser · DSP"
          title="Register as Advertiser"
          description="Run campaigns and reach audiences across publisher sites."
        />
        <ChoiceCard
          href="/ssp/sign-up"
          label="Publisher · SSP"
          title="Register as Publisher"
          description="Monetise your website's ad slots and get paid to your bank or UPI."
        />
      </div>
      <p className="text-center mt-6 text-sm text-foreground/50">
        Already have an account?{" "}
        <a href="/login" className="text-foreground font-medium underline underline-offset-2">
          Sign in
        </a>
      </p>
    </CentralPage>
  )
}
