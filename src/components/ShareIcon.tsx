import React from 'react';

type ShareIconProps = { size?: number; className?: string; style?: React.CSSProperties };

// Font Awesome FaShare glyph, matching the KONECTA native share icon.
export function ShareIcon({ size = 20, className, style }: ShareIconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 512 512" width={size} height={size} className={className} style={style} focusable="false">
      <path fill="currentColor" d="M503.7 189.8 327.4 37.1c-15.6-13.5-39.4-2.5-39.4 18.3V128C130.5 128 0 258.5 0 416c0 13.3 16.1 19.1 24.2 8.5C79.5 352.4 164.1 320 256 320h32v72.6c0 20.8 23.8 31.8 39.4 18.3l176.3-152.7c11.1-9.6 11.1-27 0-36.6z" />
    </svg>
  );
}
