import type { Metadata } from 'next'

import { LegalPage } from '@/components/legal/LegalPage'
import {
  AdPlatformConnections,
  Contact,
  HowWeUse,
  Retention,
  WhatWeCollect,
  WhoProcesses,
  YourChoices,
} from '@/components/legal/PrivacySections'
import { LEGAL_OPERATOR } from '@/lib/legal'

export const metadata: Metadata = {
  title: 'Privacy Policy | Varaads',
  description: 'What Varaads collects, why, and how you control it.',
}

export default function PrivacyPage(): React.JSX.Element {
  return (
    <LegalPage eyebrow="Legal" title="Privacy Policy">
      <p>
        This policy explains what {LEGAL_OPERATOR} collects when you use varaads.com,
        dsp.varaads.com and ssp.varaads.com, why, and how you control it. Varaads is an advertising
        platform for advertisers and publishers in India.
      </p>

      <WhatWeCollect />
      <AdPlatformConnections />
      <HowWeUse />
      <WhoProcesses />
      <Retention />
      <YourChoices />
      <Contact />
    </LegalPage>
  )
}
