import { ContactLine, LegalList, LegalSection } from '@/components/legal/LegalPage'

// The sections of the public Privacy Policy (app/privacy).

export function WhatWeCollect(): React.JSX.Element {
  return (
    <LegalSection title="What we collect">
      <LegalList
        items={[
          'Account details: your name, email address and password (stored only as a secure hash), or your Google sign-in.',
          'Business details you enter: company name, billing address and GSTIN.',
          'Your work in Varaads: campaigns, ad groups, ads, images and other files you upload, and their results.',
          'Payments: wallet top-ups, spend, receipts and publisher earnings.',
          'Sign-in cookies that keep you logged in. We do not use advertising or tracking cookies on our own pages.',
        ]}
      />
    </LegalSection>
  )
}

export function AdPlatformConnections(): React.JSX.Element {
  return (
    <LegalSection title="Google Ads and Meta Ads connections">
      <p>
        You can choose to connect a Google Ads or Meta (Facebook and Instagram) ad account so you
        can copy your existing campaigns into Varaads. When you do:
      </p>
      <LegalList
        items={[
          'We ask only for read access (for Meta, the ads_read permission). Varaads never creates, changes, pauses or deletes anything in your Google Ads or Meta account.',
          'We read your ad accounts, campaigns, ad sets or ad groups, ads, ad images and the last 30 days of results.',
          'Your access token is stored encrypted and is used only to read this data for you.',
          'We do not sell this data, share it with other advertisers, or use it to build profiles of people.',
        ]}
      />
    </LegalSection>
  )
}

export function HowWeUse(): React.JSX.Element {
  return (
    <LegalSection title="How we use your data">
      <LegalList
        items={[
          'To run your account and your campaigns, and to show you reports.',
          'To bill you, pay publishers and keep the records Indian tax law requires.',
          'To keep Varaads secure, for example to stop fraud and abuse.',
        ]}
      />
    </LegalSection>
  )
}

export function WhoProcesses(): React.JSX.Element {
  return (
    <LegalSection title="Who processes it">
      <p>
        Varaads runs on hosting providers that store and process data for us: Vercel (website),
        Render (servers) and Neon (database, in the United States). They may use it only to provide
        those services. We share data with authorities only when the law requires it.
      </p>
    </LegalSection>
  )
}

export function Retention(): React.JSX.Element {
  return (
    <LegalSection title="How long we keep it">
      <p>
        We keep your data while your account is open. Data imported from Google Ads or Meta is
        deleted as soon as you disconnect that account. Billing records are kept for as long as
        Indian tax law requires, then deleted.
      </p>
    </LegalSection>
  )
}

export function YourChoices(): React.JSX.Element {
  return (
    <LegalSection title="Your choices">
      <LegalList
        items={[
          'See and correct your details in your account settings.',
          'Disconnect Google Ads or Meta at any time in Settings → Integrations. This deletes everything imported from it.',
          'Ask us to delete your whole account. See the Data deletion page.',
        ]}
      />
    </LegalSection>
  )
}

export function Contact(): React.JSX.Element {
  return (
    <LegalSection title="Contact">
      <ContactLine />
    </LegalSection>
  )
}
