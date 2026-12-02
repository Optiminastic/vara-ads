"use client"


interface PillProps {
  label: string
  active: boolean
  onClick: () => void
  icon?: React.ReactNode
}

export function Pill({ label, active, onClick, icon }: PillProps): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-7 inline-flex items-center gap-1.5 rounded-full border px-3 text-[11px] font-medium transition-colors ${
        active
          ? "bg-[#1F40CD] text-white border-[#1F40CD]"
          : "bg-white border-[rgba(10,10,10,0.16)] text-[#0A0A0A] hover:bg-[#ECEAE2] hover:border-[rgba(10,10,10,0.3)]"
      }`}
    >
      {icon}
      {label}
    </button>
  )
}
