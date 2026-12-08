/** "See how ads look": a laptop page with a highlighted ad slot and a phone. */
export function AdsPreviewIllustration(): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 180 120"
      className="h-[112px] w-auto"
      role="img"
      aria-label="Ad preview illustration"
    >
      <ellipse cx="90" cy="108" rx="72" ry="5" fill="#37322F" opacity="0.06" />
      <rect x="30" y="20" width="104" height="72" rx="6" fill="#FFFFFF" stroke="#D9D2C8" />
      <path d="M30 26a6 6 0 0 1 6-6h92a6 6 0 0 1 6 6v6H30z" fill="#EDE8E1" />
      <circle cx="38" cy="26" r="1.8" fill="#C2410C" opacity="0.7" />
      <circle cx="44" cy="26" r="1.8" fill="#E8A33D" />
      <circle cx="50" cy="26" r="1.8" fill="#15803D" opacity="0.7" />
      <rect x="40" y="40" width="44" height="4" rx="2" fill="#CFC6BA" />
      <rect x="40" y="49" width="52" height="3" rx="1.5" fill="#E2DBD1" />
      <rect x="40" y="56" width="46" height="3" rx="1.5" fill="#E2DBD1" />
      <rect x="40" y="63" width="50" height="3" rx="1.5" fill="#E2DBD1" />
      <rect x="40" y="70" width="38" height="3" rx="1.5" fill="#E2DBD1" />
      <rect x="98" y="40" width="28" height="42" rx="3" fill="#37322F" />
      <rect x="102" y="44" width="12" height="7" rx="2" fill="#E8A33D" />
      <text x="108" y="49.6" textAnchor="middle" fontSize="5" fontWeight="700" fill="#37322F">
        AD
      </text>
      <rect x="102" y="58" width="20" height="3" rx="1.5" fill="#FAF7F2" opacity="0.85" />
      <rect x="102" y="64" width="15" height="3" rx="1.5" fill="#FAF7F2" opacity="0.5" />
      <rect x="102" y="72" width="16" height="6" rx="3" fill="#FAF7F2" />
      <path d="M22 92h120l6 8H16z" fill="#E2DBD1" />
      <rect x="138" y="50" width="30" height="52" rx="5" fill="#FFFFFF" stroke="#D9D2C8" />
      <rect x="143" y="58" width="20" height="3" rx="1.5" fill="#E2DBD1" />
      <rect x="143" y="65" width="20" height="16" rx="2" fill="#37322F" />
      <rect x="146" y="68" width="7" height="4" rx="1" fill="#E8A33D" />
      <rect x="143" y="85" width="16" height="3" rx="1.5" fill="#E2DBD1" />
      <rect x="149" y="95" width="8" height="2" rx="1" fill="#D9D2C8" />
    </svg>
  )
}
