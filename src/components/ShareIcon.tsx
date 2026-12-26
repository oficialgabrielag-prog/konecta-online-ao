import React from 'react';

type ShareIconProps = { size?: number; className?: string; style?: React.CSSProperties };

// Font Awesome FaShare glyph, matching the KONECTA native share icon.
export function ShareIcon({ size = 20, className, style }: ShareIconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} className={className} style={style} focusable="false">
      <path fill="currentColor" d="M14.7 6.3l-1.4 1.4 2.7 2.7H8c-2.2 0-4 1.8-4 4v3c0 .6.4 1 1 1s1-.4 1-1v-3c0-1.1.9-2 2-2h8l-2.7 2.7 1.4 1.4 5-5-5-5z" />
    </svg>
  );
}
