"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import { NAV_SECTIONS, activeNav } from "./navSections"

interface Props {
  sectionId: string
  onToggle: () => void
}

export function DashboardNav({ sectionId, onToggle }: Props): React.JSX.Element {
  const pathname = usePathname()
  const section = NAV_SECTIONS.find((s) => s.id === sectionId) ?? NAV_SECTIONS[0]!
  const activeHref = activeNav(pathname)?.href

  return (
    <div className="flex h-full w-44 flex-col overflow-hidden">
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-[rgba(55,50,47,0.08)] px-3">
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#37322F]">
          {section.label}
        </span>
        <button
          type="button"
          onClick={onToggle}
          className="flex h-5 w-5 items-center justify-center rounded text-[#37322F]/40 hover:bg-[rgba(55,50,47,0.08)] hover:text-[#37322F] transition-colors"
          title="Close panel"
        >
          <ChevronLeft className="size-3" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto py-1.5 ">
        {section.groups.map((group, gi) => (
          <div key={gi} className={gi > 0 ? "mt-2" : ""}>
            {group.label && (
              <p className="px-3 pb-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#37322F]/40">
                {group.label}
              </p>
            )}
            {group.items.map((item) => {
              const active = item.href === activeHref
              const Icon = item.icon
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-2 px-3 py-1.5 text-[12px] rounded-md mx-1.5 transition-colors ${
                    active
                      ? "bg-[rgba(55,50,47,0.08)] text-[#37322F] font-medium"
                      : "text-[#37322F]/70 hover:bg-[rgba(55,50,47,0.05)] hover:text-[#37322F]"
                  }`}
                >
                  <Icon className="size-3.5 shrink-0 opacity-70" />
                  {item.label}
                </Link>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
