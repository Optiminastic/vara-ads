interface TermsSection {
  title: string
  body: string[]
}

/** Varaads Publisher Terms shown during onboarding (version PUBLISHER_TERMS_VERSION). */
export const PUBLISHER_TERMS: TermsSection[] = [
  {
    title: '1. Welcome to Varaads',
    body: [
      'These terms apply when you use Varaads to show ads on your websites or apps ("your sites") and earn money from them. "You" means the person or business that owns this publisher account.',
      'By accepting, you agree to these terms and to the Varaads publisher policies linked from your dashboard.',
    ],
  },
  {
    title: '2. Your account',
    body: [
      'You must be at least 18 and able to enter a contract. Keep your sign-in details safe; you are responsible for activity on your account.',
      'You may hold one publisher account. Information you give us, including your payment details, must be true and kept up to date.',
    ],
  },
  {
    title: '3. Your sites and content',
    body: [
      'You may only place Varaads ads on sites you own or control. We may review a site before ads serve on it and may decline any site.',
      'Sites must not contain illegal content, adult content, hate, violence, malware, copyright infringement or misleading material, or anything else listed in our policies.',
    ],
  },
  {
    title: '4. Ad code and invalid activity',
    body: [
      'Use the ad code as provided and do not change how ads are shown, counted or clicked.',
      'Do not click your own ads, ask or pay others to click or view them, or use bots, auto-refresh, hidden ads or any other way to inflate traffic. Earnings from invalid activity are not paid and may be deducted.',
    ],
  },
  {
    title: '5. Payments',
    body: [
      'You earn your revenue share of what advertisers pay for valid impressions and clicks on your sites, as shown in your dashboard. Payments are made in Indian rupees to a verified bank account in your payment country.',
      'Before your first payout we will ask for identity and tax details (such as PAN and, if registered, GSTIN). Earnings are held for a review period and paid once you reach the minimum payout. Taxes such as TDS are deducted where the law requires.',
      'Your payment country is set when you create your account and cannot be changed later.',
    ],
  },
  {
    title: '6. Privacy and user consent',
    body: [
      'You must have a privacy policy on your sites that explains that third parties, including Varaads, may show ads and collect limited data such as device, approximate location and pages viewed.',
      "You must comply with applicable privacy law, including India's Digital Personal Data Protection Act, 2023, and obtain any consent it requires.",
    ],
  },
  {
    title: '7. Suspension and ending these terms',
    body: [
      'You can close your account at any time. We may pause ad serving or close an account that breaks these terms or our policies, or that puts advertisers or users at risk.',
      'Valid earnings that are not under review are paid out after closure, subject to the minimum payout.',
    ],
  },
  {
    title: '8. Liability',
    body: [
      'Varaads is provided "as is". To the extent the law allows, we are not liable for indirect or lost-profit losses, and our total liability is limited to the amounts paid to you in the three months before the claim.',
    ],
  },
  {
    title: '9. Changes and governing law',
    body: [
      'We may update these terms. For material changes we will notify you and ask you to accept the new version before you continue using Varaads.',
      'These terms are governed by the laws of India.',
    ],
  },
]
