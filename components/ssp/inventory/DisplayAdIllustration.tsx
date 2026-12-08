/** Dark top banner with an "AD" tag. */
function LeaderboardAd(): React.JSX.Element {
  return (
    <g>
      <rect x="46" y="20" width="88" height="12" rx="3" fill="#37322F" />
      <rect x="50" y="23.5" width="11" height="5" rx="1.5" fill="#E8A33D" />
      <text x="55.5" y="27.6" textAnchor="middle" fontSize="4" fontWeight="700" fill="#37322F">
        AD
      </text>
      <rect x="66" y="24.5" width="40" height="3" rx="1.5" fill="#FAF7F2" opacity="0.7" />
    </g>
  )
}

/** Article heading, text lines and image block in the main column. */
function ArticleColumn(): React.JSX.Element {
  return (
    <g>
      <rect x="46" y="40" width="44" height="4" rx="2" fill="#CFC6BA" />
      <rect x="46" y="49" width="46" height="3" rx="1.5" fill="#E2DBD1" />
      <rect x="46" y="56" width="42" height="3" rx="1.5" fill="#E2DBD1" />
      <rect x="46" y="63" width="46" height="3" rx="1.5" fill="#E2DBD1" />
      <rect x="46" y="70" width="36" height="3" rx="1.5" fill="#E2DBD1" />
      <rect x="46" y="80" width="46" height="18" rx="3" fill="#EDE8E1" />
    </g>
  )
}

/** Rectangle ad in the sidebar, with lines below it. */
function SidebarAd(): React.JSX.Element {
  return (
    <g>
      <rect x="100" y="40" width="34" height="30" rx="3" fill="#37322F" />
      <rect x="104" y="44" width="11" height="5" rx="1.5" fill="#E8A33D" />
      <text x="109.5" y="48.1" textAnchor="middle" fontSize="4" fontWeight="700" fill="#37322F">
        AD
      </text>
      <rect x="104" y="54" width="22" height="3" rx="1.5" fill="#FAF7F2" opacity="0.85" />
      <rect x="104" y="61" width="14" height="5" rx="2.5" fill="#FAF7F2" />
      <rect x="100" y="76" width="34" height="3" rx="1.5" fill="#E2DBD1" />
      <rect x="100" y="83" width="26" height="3" rx="1.5" fill="#E2DBD1" />
    </g>
  )
}

/** Display ads: a page with a rectangle ad in the sidebar and a leaderboard on top. */
export function DisplayAdIllustration(): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 180 120"
      className="h-[104px] w-auto"
      role="img"
      aria-label="Display ad illustration"
    >
      <ellipse cx="90" cy="110" rx="62" ry="5" fill="#37322F" opacity="0.06" />
      <rect x="38" y="12" width="104" height="94" rx="7" fill="#FFFFFF" stroke="#D9D2C8" />
      <LeaderboardAd />
      <ArticleColumn />
      <SidebarAd />
      <circle cx="148" cy="22" r="8" fill="#F2C26B" />
      <path
        d="M144.5 22l2.5 2.5 4.5-5"
        fill="none"
        stroke="#37322F"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
