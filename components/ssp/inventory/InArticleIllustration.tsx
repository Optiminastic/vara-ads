/** In-article ads: an article with a full-width ad between two paragraphs. */
export function InArticleIllustration(): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 180 120"
      className="h-[104px] w-auto"
      role="img"
      aria-label="In-article ad illustration"
    >
      <ellipse cx="90" cy="110" rx="62" ry="5" fill="#37322F" opacity="0.06" />
      <rect x="44" y="10" width="92" height="96" rx="7" fill="#FFFFFF" stroke="#D9D2C8" />
      <rect x="54" y="20" width="56" height="5" rx="2.5" fill="#CFC6BA" />
      <rect x="54" y="31" width="72" height="3" rx="1.5" fill="#E2DBD1" />
      <rect x="54" y="38" width="68" height="3" rx="1.5" fill="#E2DBD1" />
      <rect x="54" y="45" width="60" height="3" rx="1.5" fill="#E2DBD1" />
      <rect x="54" y="54" width="72" height="24" rx="3" fill="#37322F" />
      <rect x="59" y="59" width="11" height="5" rx="1.5" fill="#E8A33D" />
      <text x="64.5" y="63.1" textAnchor="middle" fontSize="4" fontWeight="700" fill="#37322F">
        AD
      </text>
      <rect x="59" y="68" width="34" height="3" rx="1.5" fill="#FAF7F2" opacity="0.85" />
      <rect x="104" y="64" width="16" height="7" rx="3.5" fill="#FAF7F2" />
      <rect x="54" y="84" width="72" height="3" rx="1.5" fill="#E2DBD1" />
      <rect x="54" y="91" width="64" height="3" rx="1.5" fill="#E2DBD1" />
      <rect x="54" y="98" width="40" height="3" rx="1.5" fill="#E2DBD1" />
      <path
        d="M40 54v24M140 54v24"
        stroke="#E8A33D"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeDasharray="2 3"
      />
      <path d="M36 66h8M136 66h8" stroke="#E8A33D" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}
