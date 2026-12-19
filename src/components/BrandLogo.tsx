import React from 'react';

interface BrandMarkProps {
  className?: string;
  inverted?: boolean;
  color?: string;
}

/**
 * Geometric three-pillar 'm' monogram matching the Mateus Imports brand mark.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({
  className = 'w-6 h-6',
  inverted = false,
  color,
}) => {
  const fill = color ?? (inverted ? '#0E4D28' : '#FFFFFF');
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Top solid horizontal bar */}
      <rect x="4" y="4.5" width="24" height="4.2" rx="0.4" fill={fill} />
      {/* Triple-leg rounded 'm' arch */}
      <path
        d="M5 27.5V16.4C5 12.6 8.1 10.8 11.4 10.8C13.5 10.8 15 11.7 16 12.9C17 11.7 18.5 10.8 20.6 10.8C23.9 10.8 27 12.6 27 16.4V27.5H23V16.8C23 15.2 21.9 14.3 20.5 14.3C19.1 14.3 18 15.2 18 16.8V27.5H14V16.8C14 15.2 12.9 14.3 11.5 14.3C10.1 14.3 9 15.2 9 16.8V27.5H5Z"
        fill={fill}
      />
    </svg>
  );
};
