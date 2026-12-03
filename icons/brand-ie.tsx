import React, { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  secondaryfill?: string;
  strokewidth?: number;
  title?: string;
};

// Brand logo, drawn in the brand's own colours (fill/secondaryfill are ignored).
function BrandIeIcon({ fill: _fill, secondaryfill: _secondaryfill, ...props }: IconProps): React.ReactElement {
  return (
    <svg height="18" width="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" {...props}>
      <g transform="scale(0.75)">
        <path d="M17.6 13.2H8.3c.3 2.2 1.9 3.6 4 3.6 1.5 0 2.7-.6 3.5-1.8h1.6a5.6 5.6 0 0 1-5.1 3.3c-3.3 0-5.8-2.6-5.8-6s2.5-6 5.8-6 5.4 2.5 5.4 5.9zM8.4 11.5h7.2c-.3-1.9-1.7-3.2-3.6-3.2s-3.3 1.3-3.6 3.2z" fill="#1EBBEE" /><ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-30 12 12)" fill="none" stroke="#F5B819" strokeWidth="1.6" strokeDasharray="30 4" />
      </g>
    </svg>
  );
}

export default BrandIeIcon;
