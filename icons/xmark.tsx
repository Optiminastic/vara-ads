import type { SVGProps } from 'react'
import React from 'react'

type IconProps = SVGProps<SVGSVGElement> & {
  secondaryfill?: string
  strokewidth?: number
  title?: string
}

function XmarkIcon({
  fill = 'currentColor',
  secondaryfill,
  ...props
}: IconProps): React.ReactElement {
  const sf = secondaryfill ?? fill
  return (
    <svg height="18" width="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" {...props}>
      <circle cx="9" cy="9" r="6" fill={sf} fillOpacity="0" />
      <path
        d="M4.47 4.47a.75.75 0 0 1 1.06 0L9 7.94l3.47-3.47a.75.75 0 1 1 1.06 1.06L10.06 9l3.47 3.47a.75.75 0 1 1-1.06 1.06L9 10.06l-3.47 3.47a.75.75 0 0 1-1.06-1.06L7.94 9 4.47 5.53a.75.75 0 0 1 0-1.06Z"
        fill={fill}
      />
    </svg>
  )
}

export default XmarkIcon
