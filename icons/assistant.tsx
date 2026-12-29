import React from 'react'

import type { IconProps } from '@/types'

/** The Varaads assistant: a chat bubble with a spark. */
function Assistant({
  fill = 'currentColor',
  secondaryfill,
  ...props
}: IconProps): React.JSX.Element {
  secondaryfill = secondaryfill || fill

  return (
    <svg height="18" width="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" {...props}>
      <g fill={fill}>
        <path
          d="M9 1.75C4.86 1.75 1.5 4.66 1.5 8.25C1.5 10.05 2.35 11.68 3.72 12.85L3.05 15.53C2.97 15.86 3.31 16.13 3.61 15.98L6.86 14.45C7.54 14.65 8.26 14.75 9 14.75C13.14 14.75 16.5 11.84 16.5 8.25C16.5 4.66 13.14 1.75 9 1.75Z"
          fill={secondaryfill}
          fillOpacity="0.4"
        />
        <path
          d="M9 4.5C9.25 4.5 9.46 4.67 9.52 4.91L9.87 6.33C9.97 6.73 10.27 7.03 10.67 7.13L12.09 7.48C12.33 7.54 12.5 7.75 12.5 8C12.5 8.25 12.33 8.46 12.09 8.52L10.67 8.87C10.27 8.97 9.97 9.27 9.87 9.67L9.52 11.09C9.46 11.33 9.25 11.5 9 11.5C8.75 11.5 8.54 11.33 8.48 11.09L8.13 9.67C8.03 9.27 7.73 8.97 7.33 8.87L5.91 8.52C5.67 8.46 5.5 8.25 5.5 8C5.5 7.75 5.67 7.54 5.91 7.48L7.33 7.13C7.73 7.03 8.03 6.73 8.13 6.33L8.48 4.91C8.54 4.67 8.75 4.5 9 4.5Z"
          fill={fill}
        />
      </g>
    </svg>
  )
}

export default Assistant
