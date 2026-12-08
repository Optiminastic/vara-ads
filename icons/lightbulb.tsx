import type { SVGProps } from 'react'
import React from 'react'

type IconProps = SVGProps<SVGSVGElement> & {
  secondaryfill?: string
  strokewidth?: number
  title?: string
}

function LightbulbIcon({
  fill = 'currentColor',
  secondaryfill,
  ...props
}: IconProps): React.ReactElement {
  const sf = secondaryfill ?? fill
  return (
    <svg height="18" width="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path
        d="M9 1.75a5.25 5.25 0 0 0-3.2 9.41c.6.46.95 1.1.95 1.76v.33h4.5v-.33c0-.66.35-1.3.95-1.76A5.25 5.25 0 0 0 9 1.75Z"
        fill={sf}
        fillOpacity="0.4"
      />
      <path
        d="M9 1A6 6 0 0 1 12.66 11.76c-.43.33-.66.76-.66 1.16v.83a.75.75 0 0 1-.75.75h-4.5a.75.75 0 0 1-.75-.75v-.83c0-.4-.23-.83-.66-1.16A6 6 0 0 1 9 1Zm0 1.5a4.5 4.5 0 0 0-2.74 8.07c.68.52 1.12 1.24 1.21 2.03h3.06c.09-.79.53-1.51 1.21-2.03A4.5 4.5 0 0 0 9 2.5ZM6.75 15.25h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1 0-1.5Z"
        fill={fill}
      />
    </svg>
  )
}

export default LightbulbIcon
