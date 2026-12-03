import React, { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  secondaryfill?: string;
  strokewidth?: number;
  title?: string;
};

// Brand logo, drawn in the brand's own colours (fill/secondaryfill are ignored).
function BrandSamsungInternetIcon({ fill: _fill, secondaryfill: _secondaryfill, ...props }: IconProps): React.ReactElement {
  return (
    <svg height="18" width="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" {...props}>
      <g transform="scale(0.75)">
        <circle cx="12" cy="12" r="11.5" fill="#6C5CE7" /><circle cx="12" cy="12" r="4.6" fill="#FFFFFF" /><ellipse cx="12" cy="12" rx="9" ry="3" transform="rotate(-25 12 12)" fill="none" stroke="#FFFFFF" strokeWidth="1.4" />
      </g>
    </svg>
  );
}

export default BrandSamsungInternetIcon;
