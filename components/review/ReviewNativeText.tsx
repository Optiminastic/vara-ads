import { reviewerUrl } from '@/lib/creativeReview'

import type { ReviewItem } from './types'

interface Props {
  item: ReviewItem
}

/** The text parts of a native ad, so the reviewer checks them too. */
export function ReviewNativeText({ item }: Props): React.JSX.Element | null {
  if (item.format !== 'NATIVE') return null
  const logo = reviewerUrl(item.logoUrl)
  return (
    <div className="col-span-2 space-y-1 rounded-md bg-[#FAF8F5] p-2 text-[11px] text-[#37322F]">
      <div className="flex items-center gap-2">
        {logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt="Logo" className="size-6 rounded-full border object-cover" />
        )}
        <span className="font-medium">{item.brandName}</span>
      </div>
      <p className="font-semibold">{item.headline}</p>
      <p className="text-muted-foreground">{item.description}</p>
      <p>
        Button: <span className="font-medium">{item.ctaText}</span>
      </p>
    </div>
  )
}
