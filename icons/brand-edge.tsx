import React, { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  secondaryfill?: string;
  strokewidth?: number;
  title?: string;
};

// Brand logo, drawn in the brand's own colours (fill/secondaryfill are ignored).
function BrandEdgeIcon({ fill: _fill, secondaryfill: _secondaryfill, ...props }: IconProps): React.ReactElement {
  return (
    <svg height="18" width="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" {...props}>
      <g transform="scale(0.75)">
        <defs><linearGradient id="edgeA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#0C59A4" /><stop offset="1" stopColor="#114A8B" /></linearGradient><linearGradient id="edgeB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1B9DE2" /><stop offset="0.6" stopColor="#35C1F1" /><stop offset="1" stopColor="#66EB6E" /></linearGradient></defs><path d="M21.9 15.4c-.3.2-.7.3-1 .5-1.1.4-2.3.7-3.5.7-4.6 0-8.6-3.2-8.6-7.3 0-1.2.7-2.2 1.7-2.7-4.2.2-5.3 4.5-5.3 7.1 0 7.1 6.6 7.9 8 7.9.8 0 1.9-.2 2.6-.5 3-1 5.3-3.1 6.1-5.7z" fill="url(#edgeA)" /><path d="M10 21.4a6.7 6.7 0 0 1-2-1.9 7 7 0 0 1 2.5-10.2c.3-.1.7-.3 1-.3.5 0 1 0 1.5.1h-.1c2.5.4 3.7 2 3.7 3.4 0 .4-.2 1-.6 1.6-.1.1 0 .2 0 .3.5.6 2 .9 2.6.9 2.1 0 3.6-1.7 3.6-4C22.2 5.5 17.6 1.9 12 1.9 6.8 1.9 2.6 5.7 2 10.6c.5-2.6 3.2-4.6 6.5-4.6.6 0 1.2.1 1.8.2-3 1.4-4.9 4.5-4.6 8 .3 3.2 2.3 5.8 4.3 7.2z" fill="url(#edgeB)" />
      </g>
    </svg>
  );
}

export default BrandEdgeIcon;
