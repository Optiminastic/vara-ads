/** Laptop screen with an amber header bar. */
function ScreenFrame(): React.JSX.Element {
  return (
    <g>
      <rect x="40" y="12" width="230" height="146" rx="10" fill="#37322F" />
      <rect x="48" y="20" width="214" height="130" rx="4" fill="#FFFFFF" />
      <rect x="48" y="20" width="214" height="14" rx="4" fill="#E8A33D" />
      <rect x="56" y="25" width="34" height="4" rx="2" fill="#FFFFFF" fillOpacity="0.8" />
    </g>
  )
}

/** Dashed above-the-fold ad slot under the header. */
function TopAdSlot(): React.JSX.Element {
  return (
    <g>
      <rect
        x="84"
        y="40"
        width="142"
        height="18"
        rx="2"
        fill="#F4F1EC"
        stroke="#E8A33D"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      <rect x="90" y="46" width="70" height="6" rx="1" fill="#8E8780" />
    </g>
  )
}

/** Article heading and text lines in the content column. */
function ArticleLines(): React.JSX.Element {
  return (
    <g>
      <rect x="56" y="66" width="120" height="5" rx="2.5" fill="#37322F" fillOpacity="0.75" />
      {[78, 85, 92, 102, 109, 116, 126, 133].map((y, i) => (
        <rect
          key={y}
          x="56"
          y={y}
          width={i % 3 === 2 ? 96 : 120}
          height="3"
          rx="1.5"
          fill="#C9C1B8"
        />
      ))}
    </g>
  )
}

/** Dashed sidebar ad slot, with an empty block below it. */
function SideAdSlot(): React.JSX.Element {
  return (
    <g>
      <rect
        x="186"
        y="66"
        width="68"
        height="56"
        rx="2"
        fill="#F4F1EC"
        stroke="#E8A33D"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      <rect x="192" y="72" width="56" height="28" rx="1" fill="#8E8780" />
      <rect x="192" y="105" width="40" height="3" rx="1.5" fill="#8E8780" />
      <rect x="192" y="111" width="30" height="3" rx="1.5" fill="#8E8780" />
      <rect x="186" y="128" width="68" height="16" rx="2" fill="#F4F1EC" />
    </g>
  )
}

/** Amber check-mark badges next to both slots. */
function CheckBadges(): React.JSX.Element {
  return (
    <g>
      <circle cx="232" cy="49" r="9" fill="#E8A33D" />
      <path
        d="M228 49 l3 3 l5-6"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="262" cy="94" r="9" fill="#E8A33D" />
      <path
        d="M258 94 l3 3 l5-6"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  )
}

/** Tips graphic: a page with display ad slots in the content column and above the fold. */
export function DisplayPlacementArt(): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 300 170"
      className="h-auto w-full max-w-[300px]"
      role="img"
      aria-label="Display ads placed in the content area of a page"
    >
      <ScreenFrame />
      <TopAdSlot />
      <ArticleLines />
      <SideAdSlot />
      <CheckBadges />
    </svg>
  )
}
