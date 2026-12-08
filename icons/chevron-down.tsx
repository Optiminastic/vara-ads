import type { SVGProps } from 'react'
import React from 'react'

type IconProps = SVGProps<SVGSVGElement> & {
  secondaryfill?: string
  strokewidth?: number
  title?: string
}

function ChevronDownIcon({
  fill = 'currentColor',
  secondaryfill,
  ...props
}: IconProps): React.ReactElement {
  const sf = secondaryfill ?? fill
  return (
    <svg height="18" width="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path
        d="M4.47 6.47a.75.75 0 0 1 1.06 0L9 9.94l3.47-3.47a.75.75 0 1 1 1.06 1.06l-4 4a.75.75 0 0 1-1.06 0l-4-4a.75.75 0 0 1 0-1.06Z"
        fill={fill}
      />
      <path d="M9 12.25 5 8.25h8Z" fill={sf} fillOpacity="0.4" />
    </svg>
  )
}

export default ChevronDownIcon
