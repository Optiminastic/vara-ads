type SampleAdShape = 'rail' | 'banner' | 'box' | 'card'

interface SampleAdProps {
  shape: SampleAdShape
  label: string
}

const SHAPE: Record<SampleAdShape, string> = {
  rail: 'h-full w-full flex-col justify-center gap-3 px-2 text-center',
  banner: 'h-full w-full flex-row items-center gap-3 px-3',
  box: 'h-full w-full flex-col items-center justify-center gap-2 text-center',
  card: 'h-full w-full flex-col items-center justify-center gap-3 text-center',
}

/** A Varaads-styled stand-in ad used only in the preview. */
export function SampleAd({ shape, label }: SampleAdProps): React.JSX.Element {
  const big = shape === 'box' || shape === 'card'
  return (
    <div
      className={`relative flex overflow-hidden rounded-md border border-[#E8A33D]/40 bg-gradient-to-br from-[#37322F] to-[#4A433E] text-[#FAF7F2] ${SHAPE[shape]}`}
    >
      <span className="absolute top-1.5 right-1.5 rounded bg-[#E8A33D] px-1 text-[8px] leading-[12px] font-bold text-[#37322F]">
        AD
      </span>
      <span
        className={`flex shrink-0 items-center justify-center rounded-md bg-[#FAF7F2] font-semibold text-[#37322F] ${big ? 'size-10 text-lg' : 'size-7 text-sm'} ${shape === 'rail' ? 'mx-auto' : ''}`}
      >
        V
      </span>
      <span className="min-w-0">
        <span className={`block leading-tight font-medium ${big ? 'text-[15px]' : 'text-[12px]'}`}>
          Varaads ad example
        </span>
        <span className="block text-[10px] text-[#FAF7F2]/65">{label}</span>
      </span>
    </div>
  )
}
