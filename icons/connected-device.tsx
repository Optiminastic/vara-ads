import React, { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  secondaryfill?: string;
  strokewidth?: number;
  title?: string;
};

function ConnectedDeviceIcon({ fill = "currentColor", secondaryfill, ...props }: IconProps): React.ReactElement {
  const sf = secondaryfill ?? fill;
  return (
    <svg height="18" width="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" {...props}>
      <rect x="1.75" y="4" width="14.5" height="9" rx="1.5" fill={sf} fillOpacity="0.4" />
      <path
        d="M5.47 1.22a.75.75 0 0 1 1.06 0L9 3.69l2.47-2.47a.75.75 0 1 1 1.06 1.06l-1.47 1.47h2.69A2 2 0 0 1 16 5.75v6.5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6.5a2 2 0 0 1 2-2h2.69L5.47 2.28a.75.75 0 0 1 0-1.06ZM4 5.25a.5.5 0 0 0-.5.5v6.5a.5.5 0 0 0 .5.5h10a.5.5 0 0 0 .5-.5v-6.5a.5.5 0 0 0-.5-.5H4ZM6 15.75a.75.75 0 0 0 0 1.5h6a.75.75 0 0 0 0-1.5H6Z"
        fill={fill}
      />
    </svg>
  );
}

export default ConnectedDeviceIcon;
