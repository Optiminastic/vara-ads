import { TeaIllustration } from './TeaIllustration'

type ExampleVariant = 'text' | 'image'

interface ExampleAdProps {
  width: number
  height: number
  variant: ExampleVariant
}

interface LayoutProps {
  variant: ExampleVariant
}

const AD = {
  title: 'Fresh masala chai, delivered hot',
  brand: 'Kesar Tea Co.',
  body: 'Hand-blended Assam leaves with cardamom and ginger. First box free this week.',
}

const PILL =
  'shrink-0 rounded-full bg-[#1F1C1A] text-center font-semibold text-white shadow-[0_2px_6px_rgba(0,0,0,0.25)]'

function Badge(): React.JSX.Element {
  return (
    <span className="absolute top-1 right-1 z-10 rounded bg-[#E8A33D] px-1 text-[8px] leading-[12px] font-bold text-[#37322F]">
      AD
    </span>
  )
}

/** Wide and short (e.g. 728×90): text ad, or image + title block + description. */
function Strip({ variant }: LayoutProps): React.JSX.Element {
  if (variant === 'text') {
    return (
      <div className="flex h-full items-center gap-6 px-8">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[22px] leading-tight font-medium text-[#1F1C1A]">
            {AD.title}
          </p>
          <p className="line-clamp-2 text-[13px] leading-snug text-[#6B645E]">
            {AD.body} <span className="text-[#37322F]">{AD.brand}</span>
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-[#37322F] px-6 py-1.5 text-[12px] font-semibold text-white">
          ORDER NOW
        </span>
      </div>
    )
  }
  return (
    <div className="flex h-full items-stretch">
      <div className="h-full w-[24%] shrink-0">
        <TeaIllustration />
      </div>
      <div className="flex w-[34%] shrink-0 flex-col justify-center bg-[#F4F1EC] px-4">
        <p className="line-clamp-2 text-[17px] leading-tight font-semibold text-[#1F1C1A]">
          {AD.title}
        </p>
        <p className="mt-1 text-[10px] text-[#B5651D]">{AD.brand}</p>
      </div>
      <p className="line-clamp-4 flex-1 self-center px-4 text-[11px] leading-snug text-[#37322F]">
        {AD.body}
      </p>
      <div className="flex shrink-0 items-center pr-6">
        <span className={`${PILL} w-32 py-2 text-[12px]`}>More</span>
      </div>
    </div>
  )
}

/** Tall (e.g. 300×600): text card with a button bar, or image + centred card. */
function Tall({ variant }: LayoutProps): React.JSX.Element {
  if (variant === 'text') {
    return (
      <div className="h-full bg-[#F4F1EC] p-5">
        <div className="flex h-full flex-col overflow-hidden rounded-sm bg-white shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
          <div className="flex-1 space-y-4 p-6">
            <p className="text-[34px] leading-[1.15] font-medium text-[#1F1C1A]">{AD.title}</p>
            <p className="text-[12px] text-[#6B645E]">{AD.brand}</p>
            <p className="text-[19px] leading-snug text-[#6B645E]">{AD.body}</p>
          </div>
          <div className="flex justify-center bg-[#EDE8E1] py-8">
            <span className="rounded-full bg-[#37322F] px-11 py-2.5 text-[15px] font-semibold text-white">
              ORDER NOW
            </span>
          </div>
        </div>
      </div>
    )
  }
  return (
    <div className="flex h-full flex-col bg-[#F4F1EC]">
      <div className="h-[27%] shrink-0">
        <TeaIllustration />
      </div>
      <div className="flex flex-1 p-4">
        <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-white px-5 text-center shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
          <p className="text-[26px] leading-tight font-semibold text-[#1F1C1A]">{AD.title}</p>
          <p className="text-[13px] text-[#1F1C1A]">{AD.brand}</p>
          <p className="text-[15px] leading-snug text-[#37322F]">{AD.body}</p>
          <span className={`${PILL} mt-2 w-[200px] py-5 text-[24px] font-medium`}>More</span>
        </div>
      </div>
    </div>
  )
}

/** Square-ish (e.g. 300×250). */
function Box({ variant }: LayoutProps): React.JSX.Element {
  if (variant === 'image') {
    return (
      <div className="flex h-full flex-col">
        <div className="min-h-0 flex-1">
          <TeaIllustration />
        </div>
        <div className="flex items-center gap-2 bg-[#F7F3EE] px-3 py-2">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-semibold text-[#1F1C1A]">{AD.title}</p>
            <p className="truncate text-[10px] text-[#6B645E]">{AD.brand}</p>
          </div>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#1F1C1A] text-white">
            ›
          </span>
        </div>
      </div>
    )
  }
  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-1.5 p-4">
        <p className="text-[19px] leading-tight font-semibold text-[#1F1C1A]">{AD.title}</p>
        <p className="text-[11px] text-[#6B645E]">{AD.brand}</p>
        <p className="text-[12px] leading-snug text-[#5F5853]">{AD.body}</p>
      </div>
      <div className="flex justify-center bg-[#F0ECE6] py-2.5">
        <span className="rounded-full bg-[#37322F] px-8 py-1.5 text-[12px] font-semibold text-white">
          ORDER NOW
        </span>
      </div>
    </div>
  )
}

/** Pick the layout that suits the ad's aspect ratio. */
function layoutFor(ratio: number): (props: LayoutProps) => React.JSX.Element {
  if (ratio >= 3) return Strip
  if (ratio <= 0.62) return Tall
  return Box
}

/** A sample advertiser ad drawn at an exact pixel size. */
export function ExampleAd({ width, height, variant }: ExampleAdProps): React.JSX.Element {
  const ratio = width / height
  const Layout = layoutFor(ratio)
  return (
    <div
      className="relative overflow-hidden border border-[rgba(55,50,47,0.14)] bg-white"
      style={{ width, height }}
    >
      <Badge />
      <Layout variant={variant} />
    </div>
  )
}
