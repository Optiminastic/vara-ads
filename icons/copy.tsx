import type { SVGProps } from 'react'
import React from 'react'

type IconProps = SVGProps<SVGSVGElement> & {
  secondaryfill?: string
  strokewidth?: number
  title?: string
}

function CopyIcon({
  fill = 'currentColor',
  secondaryfill,
  ...props
}: IconProps): React.ReactElement {
  const sf = secondaryfill ?? fill
  return (
    <svg height="18" width="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" {...props}>
      <rect x="6" y="6" width="9.5" height="9.5" rx="2" fill={sf} fillOpacity="0.4" />
      <path
        d="M8 5.25h5.5A2.75 2.75 0 0 1 16.25 8v5.5a2.75 2.75 0 0 1-2.75 2.75H8A2.75 2.75 0 0 1 5.25 13.5V8A2.75 2.75 0 0 1 8 5.25Zm0 1.5c-.69 0-1.25.56-1.25 1.25v5.5c0 .69.56 1.25 1.25 1.25h5.5c.69 0 1.25-.56 1.25-1.25V8c0-.69-.56-1.25-1.25-1.25H8ZM4.5 1.75H10a2.75 2.75 0 0 1 2.6 1.85.75.75 0 1 1-1.42.5A1.25 1.25 0 0 0 10 3.25H4.5c-.69 0-1.25.56-1.25 1.25V10c0 .55.35 1.01.85 1.18a.75.75 0 1 1-.5 1.42A2.75 2.75 0 0 1 1.75 10V4.5A2.75 2.75 0 0 1 4.5 1.75Z"
        fill={fill}
      />
    </svg>
  )
}

export default CopyIcon
