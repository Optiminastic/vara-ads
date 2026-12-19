import type { Metadata } from 'next'

import { ContactLine, LegalList, LegalPage, LegalSection } from '@/components/legal/LegalPage'

export const metadata: Metadata = {
  title: 'Data deletion | Varaads',
  description:
    'How to delete the data Varaads holds about you, including data from Meta and Google Ads.',
}

export default function DataDeletionPage(): React.JSX.Element {
  return (
    <LegalPage eyebrow="Legal" title="Delete your data">
      <MetaDeletion />

      <LegalSection title="Delete data imported from Google Ads">
        <p>
          The same way: Settings → Integrations → Google Ads → Disconnect. Everything imported from
          Google Ads is deleted and Google is asked to withdraw access.
        </p>
      </LegalSection>

      <LegalSection title="Delete your whole Varaads account">
        <p>
          Ask us to delete your account. We delete your profile, campaigns, uploads and connections
          within 30 days. Payment and tax records that Indian law requires us to keep are kept only
          for that period and then deleted.
        </p>
        <ContactLine />
      </LegalSection>
    </LegalPage>
  )
}

function MetaDeletion(): React.JSX.Element {
  return (
    <LegalSection title="Delete data imported from Meta (Facebook and Instagram)">
      <p>You can do this yourself at any time. It takes effect immediately.</p>
      <LegalList
        items={[
          'Sign in at dsp.varaads.com.',
          'Open Settings → Integrations.',
          'Under Meta Ads, click Disconnect and confirm.',
        ]}
      />
      <p>
        Varaads then deletes your Meta connection, its encrypted access token, and every ad account,
        campaign, ad set, ad and result imported from Meta, and asks Meta to withdraw the access you
        granted.
      </p>
      <p>
        You can also remove Varaads from Facebook: go to Facebook Settings → Business integrations,
        select Varaads and click Remove. The next time Varaads tries to read your ads, the
        connection stops working and you can disconnect it as above.
      </p>
      <p>
        Campaigns you chose to copy into Varaads become your own Varaads drafts. They stay until you
        delete them, like any other campaign you create.
      </p>
    </LegalSection>
  )
}
