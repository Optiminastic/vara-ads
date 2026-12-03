import React, { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  secondaryfill?: string;
  strokewidth?: number;
  title?: string;
};

// Brand logo, drawn in the brand's own colours (fill/secondaryfill are ignored).
function BrandChromeIcon({ fill: _fill, secondaryfill: _secondaryfill, ...props }: IconProps): React.ReactElement {
  return (
    <svg height="18" width="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" {...props}>
      <g transform="scale(0.75)">
        <path d="M12.000 7.000L21.798 7.000A11 11 0 0 0 2.771 6.015L7.670 14.500A5 5 0 0 1 12.000 7.000Z" fill="#EA4335" /><path d="M16.330 14.500L11.431 22.985A11 11 0 0 0 21.798 7.000L12.000 7.000A5 5 0 0 1 16.330 14.500Z" fill="#FBBC04" /><path d="M7.670 14.500L2.771 6.015A11 11 0 0 0 11.431 22.985L16.330 14.500A5 5 0 0 1 7.670 14.500Z" fill="#34A853" /><circle cx="12" cy="12" r="5" fill="#FFFFFF" /><circle cx="12" cy="12" r="4" fill="#1A73E8" />
      </g>
    </svg>
  );
}

export default BrandChromeIcon;
