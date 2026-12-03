import React, { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  secondaryfill?: string;
  strokewidth?: number;
  title?: string;
};

function TabletIcon({ fill = "currentColor", secondaryfill, ...props }: IconProps): React.ReactElement {
  const sf = secondaryfill ?? fill;
  return (
    <svg height="18" width="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" {...props}>
      <rect x="3" y="1.75" width="12" height="14.5" rx="1.75" fill={sf} fillOpacity="0.4" />
      <path
        d="M4.75 1.75A1.75 1.75 0 0 0 3 3.5v11c0 .97.78 1.75 1.75 1.75h8.5A1.75 1.75 0 0 0 15 14.5v-11a1.75 1.75 0 0 0-1.75-1.75h-8.5Zm0 1.5h8.5a.25.25 0 0 1 .25.25v11a.25.25 0 0 1-.25.25h-8.5a.25.25 0 0 1-.25-.25v-11a.25.25 0 0 1 .25-.25ZM7.75 12.5a.75.75 0 0 0 0 1.5h2.5a.75.75 0 0 0 0-1.5h-2.5Z"
        fill={fill}
      />
    </svg>
  );
}

export default TabletIcon;
