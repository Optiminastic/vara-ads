import type { SVGProps } from 'react'
import React from 'react'

type IconProps = SVGProps<SVGSVGElement> & {
  secondaryfill?: string
  strokewidth?: number
  title?: string
}

function CodeBracketsIcon({
  fill = 'currentColor',
  secondaryfill,
  ...props
}: IconProps): React.ReactElement {
  const sf = secondaryfill ?? fill
  return (
    <svg height="18" width="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path
        d="M10.4 2.77a.75.75 0 0 1 .53.92l-2.75 10.5a.75.75 0 1 1-1.45-.38l2.75-10.5a.75.75 0 0 1 .92-.54Z"
        fill={sf}
        fillOpacity="0.4"
      />
      <path
        d="M5.03 5.22a.75.75 0 0 1 0 1.06L2.31 9l2.72 2.72a.75.75 0 1 1-1.06 1.06L.72 9.53a.75.75 0 0 1 0-1.06l3.25-3.25a.75.75 0 0 1 1.06 0Zm7.94 0a.75.75 0 0 1 1.06 0l3.25 3.25a.75.75 0 0 1 0 1.06l-3.25 3.25a.75.75 0 1 1-1.06-1.06L15.69 9l-2.72-2.72a.75.75 0 0 1 0-1.06Z"
        fill={fill}
      />
    </svg>
  )
}

export default CodeBracketsIcon
