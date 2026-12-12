import type React from 'react'
import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & {
  secondaryfill?: string
  strokewidth?: number
  title?: string
}

function SignOutIcon({
  fill = 'currentColor',
  secondaryfill,
  ...props
}: IconProps): React.ReactElement {
  const faded = secondaryfill ?? fill
  return (
    <svg height="18" width="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path
        d="M4.75 2.5H9.25C9.664 2.5 10 2.836 10 3.25C10 3.664 9.664 4 9.25 4H4.75C4.474 4 4.25 4.224 4.25 4.5V13.5C4.25 13.776 4.474 14 4.75 14H9.25C9.664 14 10 14.336 10 14.75C10 15.164 9.664 15.5 9.25 15.5H4.75C3.645 15.5 2.75 14.605 2.75 13.5V4.5C2.75 3.395 3.645 2.5 4.75 2.5Z"
        fill={faded}
        fillOpacity="0.4"
      />
      <path
        d="M12.22 5.22C12.513 4.927 12.987 4.927 13.28 5.22L16.53 8.47C16.823 8.763 16.823 9.237 16.53 9.53L13.28 12.78C12.987 13.073 12.513 13.073 12.22 12.78C11.927 12.487 11.927 12.013 12.22 11.72L14.19 9.75H7.25C6.836 9.75 6.5 9.414 6.5 9C6.5 8.586 6.836 8.25 7.25 8.25H14.19L12.22 6.28C11.927 5.987 11.927 5.513 12.22 5.22Z"
        fill={fill}
      />
    </svg>
  )
}

export default SignOutIcon
