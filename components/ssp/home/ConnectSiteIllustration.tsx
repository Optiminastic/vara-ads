/** "Connect your site": a site and the Varaads tile joined like puzzle pieces. */
export function ConnectSiteIllustration(): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 180 120"
      className="h-[112px] w-auto"
      role="img"
      aria-label="Connect site illustration"
    >
      <ellipse cx="92" cy="108" rx="66" ry="5" fill="#37322F" opacity="0.06" />
      <path d="M40 22h44v26a8 8 0 1 1 0 16v38H40z" fill="#EDE8E1" />
      <rect x="48" y="32" width="26" height="4" rx="2" fill="#CFC6BA" />
      <rect x="48" y="41" width="20" height="3" rx="1.5" fill="#E2DBD1" />
      <rect x="48" y="72" width="26" height="14" rx="2" fill="#E2DBD1" />
      <path d="M96 48h44v54H96V64a8 8 0 1 0 0-16z" fill="#37322F" />
      <text x="119" y="83" textAnchor="middle" fontSize="22" fontWeight="600" fill="#FAF7F2">
        V
      </text>
      <circle cx="134" cy="56" r="3" fill="#E8A33D" />
      <path
        d="M88 56h6"
        stroke="#E8A33D"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="1 3"
      />
      <circle cx="146" cy="36" r="10" fill="#E8F5E9" stroke="#15803D" strokeOpacity="0.35" />
      <path
        d="M141.5 36.2l3 3 6-6"
        fill="none"
        stroke="#15803D"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
