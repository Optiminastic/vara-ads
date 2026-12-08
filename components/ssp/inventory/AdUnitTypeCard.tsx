import Link from 'next/link'

interface AdUnitTypeCardProps {
  badge: string
  title: string
  description: string
  illustration: React.ReactNode
  href: string
}

/** One "Create new ad unit" choice on the Ads page. */
export function AdUnitTypeCard({
  badge,
  title,
  description,
  illustration,
  href,
}: AdUnitTypeCardProps): React.JSX.Element {
  return (
    <Link
      href={href}
      className="group flex flex-col rounded-xl border border-[rgba(55,50,47,0.12)] bg-white p-4 text-left shadow-[0_1px_0_rgba(255,255,255,0.6),0_8px_24px_-16px_rgba(55,50,47,0.2)] transition hover:-translate-y-0.5 hover:border-[rgba(55,50,47,0.3)] focus-visible:ring-2 focus-visible:ring-[#37322F]/40 focus-visible:outline-none"
    >
      <span className="w-fit rounded-md bg-[#F0ECE6] px-2 py-0.5 text-[10px] font-medium text-[#37322F]/70">
        {badge}
      </span>
      <span className="flex justify-center py-4">{illustration}</span>
      <span className="text-[14px] font-medium tracking-tight text-[#37322F]">{title}</span>
      <span className="text-muted-foreground mt-1 text-[11px] leading-relaxed">{description}</span>
      <span className="mt-3 text-[11px] font-medium text-[#37322F] underline-offset-2 group-hover:underline">
        Create →
      </span>
    </Link>
  )
}
