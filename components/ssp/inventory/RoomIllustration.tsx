/** Product art for the in-article sample ad (a fictional furniture brand). */
export function RoomIllustration(): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 480 250"
      preserveAspectRatio="xMidYMid slice"
      className="block h-full w-full"
      aria-hidden
    >
      <rect width="480" height="250" fill="#6F8F6A" />
      <rect y="190" width="480" height="60" fill="#B89A72" />
      <rect x="150" y="40" width="70" height="46" fill="#F2E8D8" stroke="#37322F" strokeWidth="3" />
      <rect x="236" y="52" width="30" height="30" fill="#F2E8D8" stroke="#37322F" strokeWidth="3" />
      <rect x="282" y="36" width="24" height="24" fill="#F2E8D8" stroke="#37322F" strokeWidth="3" />
      <rect x="120" y="128" width="240" height="56" rx="12" fill="#E9E4DC" />
      <rect x="110" y="112" width="40" height="76" rx="12" fill="#DCD5CA" />
      <rect x="330" y="112" width="40" height="76" rx="12" fill="#DCD5CA" />
      <rect x="150" y="104" width="180" height="34" rx="10" fill="#F1ECE4" />
      <rect x="196" y="112" width="34" height="22" rx="5" fill="#E8A33D" />
      <rect x="166" y="200" width="150" height="16" rx="4" fill="#8A6B47" />
      <path
        d="M60 190c0-60 20-90 30-100M76 190c4-40 26-60 40-64M50 190c-10-40-4-70 6-80"
        stroke="#3E5A3A"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M400 70v120M380 70h40l-8 24h-24z" stroke="#37322F" strokeWidth="4" fill="#F2C26B" />
    </svg>
  )
}
