/** Laptop screen with an amber header bar. */
function ScreenFrame(): React.JSX.Element {
  return (
    <g>
      <rect x="96" y="22" width="190" height="136" rx="10" fill="#37322F" />
      <rect x="104" y="30" width="174" height="120" rx="4" fill="#FFFFFF" />
      <rect x="104" y="30" width="174" height="14" rx="4" fill="#E8A33D" />
      <rect x="112" y="35" width="34" height="4" rx="2" fill="#FFFFFF" fillOpacity="0.8" />
    </g>
  )
}

/** Article heading, two paragraphs, the dashed ad slot, then more text. */
function ArticleBody(): React.JSX.Element {
  return (
    <g>
      <rect x="112" y="52" width="104" height="5" rx="2.5" fill="#37322F" fillOpacity="0.75" />
      <rect x="112" y="63" width="104" height="3" rx="1.5" fill="#C9C1B8" />
      <rect x="112" y="70" width="96" height="3" rx="1.5" fill="#C9C1B8" />
      <rect x="112" y="80" width="104" height="3" rx="1.5" fill="#C9C1B8" />
      <rect x="112" y="87" width="88" height="3" rx="1.5" fill="#C9C1B8" />
      <rect
        x="140"
        y="97"
        width="56"
        height="26"
        rx="2"
        fill="#F4F1EC"
        stroke="#E8A33D"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      <rect x="146" y="102" width="44" height="10" rx="1" fill="#8E8780" />
      <rect x="146" y="115" width="30" height="3" rx="1.5" fill="#8E8780" />
      <rect x="112" y="131" width="104" height="3" rx="1.5" fill="#C9C1B8" />
      <rect x="112" y="138" width="80" height="3" rx="1.5" fill="#C9C1B8" />
    </g>
  )
}

/** Sidebar with placeholder lines. */
function Sidebar(): React.JSX.Element {
  return (
    <g>
      <rect x="226" y="52" width="44" height="90" rx="2" fill="#F4F1EC" />
      {[60, 72, 84, 96, 108].map(y => (
        <rect key={y} x="232" y={y} width="32" height="3" rx="1.5" fill="#D8D1C9" />
      ))}
    </g>
  )
}

/** The in-article ad card floating outside the screen. */
function FloatingAd(): React.JSX.Element {
  return (
    <g>
      <rect
        x="10"
        y="8"
        width="110"
        height="80"
        fill="#FFFFFF"
        stroke="#E8A33D"
        strokeWidth="2"
        strokeDasharray="6 4"
      />
      <rect x="18" y="16" width="94" height="34" rx="2" fill="#C9DCEB" />
      <circle cx="28" cy="24" r="4" fill="#E8A33D" />
      <path d="M18 50 L40 34 L58 46 L74 36 L112 50 Z" fill="#E8A33D" fillOpacity="0.85" />
      <rect x="18" y="50" width="94" height="5" fill="#3F7CC8" />
      <rect x="18" y="62" width="86" height="4" rx="2" fill="#5F5853" />
      <rect x="18" y="72" width="60" height="4" rx="2" fill="#5F5853" />
    </g>
  )
}

/** Arrow from the ad card into the article slot. */
function MoveArrow(): React.JSX.Element {
  return (
    <g>
      <path
        d="M64 92 V118 Q64 124 70 124 H128"
        fill="none"
        stroke="#E8A33D"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path d="M126 116 L138 124 L126 132 Z" fill="#E8A33D" />
    </g>
  )
}

/** Tips graphic: an in-article ad moving into the body of an article, two paragraphs down. */
export function InArticlePlacementArt(): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 300 170"
      className="h-auto w-full max-w-[300px]"
      role="img"
      aria-label="An ad placed two paragraphs into an article"
    >
      <ScreenFrame />
      <ArticleBody />
      <Sidebar />
      <FloatingAd />
      <MoveArrow />
    </svg>
  )
}
