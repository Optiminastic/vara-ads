/** Product art for the sample ads (a fictional tea brand). */
export function TeaIllustration(): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 320 180"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      aria-hidden
    >
      <rect width="320" height="180" fill="#E9DFD0" />
      <rect y="128" width="320" height="52" fill="#C9B497" />
      <ellipse cx="160" cy="132" rx="70" ry="9" fill="#37322F" opacity="0.15" />
      <path
        d="M112 78h96l-8 50a10 10 0 0 1-10 8h-60a10 10 0 0 1-10-8z"
        fill="#FAF7F2"
        stroke="#37322F"
        strokeWidth="3"
      />
      <path d="M208 88h12a16 16 0 0 1 0 32h-16" fill="none" stroke="#37322F" strokeWidth="3" />
      <ellipse cx="160" cy="80" rx="48" ry="7" fill="#B5651D" />
      <path
        d="M140 66c-6-8 6-12 0-22M160 64c-6-8 6-12 0-22M180 66c-6-8 6-12 0-22"
        stroke="#FAF7F2"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="252" cy="138" r="7" fill="#E8A33D" />
      <circle cx="266" cy="144" r="5" fill="#E8A33D" opacity="0.8" />
      <path d="M48 140c10-30 30-40 40-38-4 14-18 30-40 38z" fill="#5C7A4A" />
    </svg>
  )
}
