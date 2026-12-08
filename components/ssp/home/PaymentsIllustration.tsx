/** "Tell us about you": a payee card, a form sheet, a pencil and a rupee coin. */
export function PaymentsIllustration(): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 180 120"
      className="h-[112px] w-auto"
      role="img"
      aria-label="Payment details illustration"
    >
      <ellipse cx="92" cy="108" rx="70" ry="5" fill="#37322F" opacity="0.06" />
      <path d="M44 18h46l14 14v72H44z" fill="#EDE8E1" />
      <path d="M90 18v14h14" fill="#E2DBD1" />
      <rect x="54" y="44" width="40" height="3" rx="1.5" fill="#D9D1C6" />
      <rect x="54" y="52" width="30" height="3" rx="1.5" fill="#D9D1C6" />
      <rect x="62" y="58" width="76" height="44" rx="6" fill="#FFFFFF" stroke="#D9D2C8" />
      <circle cx="80" cy="77" r="9" fill="#37322F" />
      <circle cx="80" cy="74.5" r="3.2" fill="#FAF7F2" />
      <path d="M74 82.5c1.4-2.6 3.6-3.8 6-3.8s4.6 1.2 6 3.8" fill="#FAF7F2" />
      <rect x="95" y="70" width="32" height="3.5" rx="1.75" fill="#CFC6BA" />
      <rect x="95" y="78" width="24" height="3.5" rx="1.75" fill="#E2DBD1" />
      <rect x="95" y="86" width="28" height="3.5" rx="1.75" fill="#E2DBD1" />
      <g transform="rotate(-24 152 60)">
        <rect x="147" y="22" width="10" height="62" rx="2" fill="#E8A33D" />
        <rect x="147" y="22" width="10" height="7" rx="2" fill="#C2410C" opacity="0.8" />
        <path d="M147 84h10l-5 11z" fill="#F3D9B5" />
        <path d="M150.6 91.5h2.8L152 95z" fill="#37322F" />
      </g>
      <circle cx="40" cy="86" r="13" fill="#F2C26B" stroke="#E0A63F" strokeWidth="2" />
      <text x="40" y="91" textAnchor="middle" fontSize="14" fontWeight="600" fill="#8A5A12">
        ₹
      </text>
    </svg>
  )
}
