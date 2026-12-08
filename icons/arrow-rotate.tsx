import type { SVGProps } from 'react'
import React from 'react'

type IconProps = SVGProps<SVGSVGElement> & {
  secondaryfill?: string
  strokewidth?: number
  title?: string
}

function ArrowRotateIcon({
  fill = 'currentColor',
  secondaryfill,
  ...props
}: IconProps): React.ReactElement {
  const sf = secondaryfill ?? fill
  return (
    <svg height="18" width="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" {...props}>
      <circle cx="9" cy="9" r="5" fill={sf} fillOpacity="0.4" />
      <path
        d="M9 2.75a6.24 6.24 0 0 1 4.75 2.19V3.5a.75.75 0 0 1 1.5 0V7a.75.75 0 0 1-.75.75H11a.75.75 0 0 1 0-1.5h1.78A4.75 4.75 0 1 0 13.75 9a.75.75 0 0 1 1.5 0A6.25 6.25 0 1 1 9 2.75Z"
        fill={fill}
      />
    </svg>
  )
}

export default ArrowRotateIcon
