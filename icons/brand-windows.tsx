import React, { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  secondaryfill?: string;
  strokewidth?: number;
  title?: string;
};

// Brand logo, drawn in the brand's own colours (fill/secondaryfill are ignored).
function BrandWindowsIcon({ fill: _fill, secondaryfill: _secondaryfill, ...props }: IconProps): React.ReactElement {
  return (
    <svg height="18" width="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" {...props}>
      <g transform="scale(0.75)">
        <path d="M2 2h9.25v9.25H2z M12.75 2H22v9.25h-9.25z M2 12.75h9.25V22H2z M12.75 12.75H22V22h-9.25z" fill="#0078D4" />
      </g>
    </svg>
  );
}

export default BrandWindowsIcon;
