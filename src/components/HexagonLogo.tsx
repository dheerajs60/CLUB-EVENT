import React from 'react';

interface HexagonLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showGlow?: boolean;
}

export const HexagonLogo: React.FC<HexagonLogoProps> = ({
  size = 'md',
  className = '',
  showGlow = false,
}) => {
  const dimensions = {
    sm: 'w-7 h-7',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
  }[size];

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${dimensions} ${className}`}>
      {showGlow && (
        <div className="absolute inset-0 bg-[#c9a227]/20 blur-md rounded-full -z-10 animate-pulse" />
      )}
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-[0_2px_8px_rgba(201,162,39,0.3)]"
      >
        {/* Outer Hexagon */}
        <polygon
          points="50,4 90,26 90,74 50,96 10,74 10,26"
          stroke="#c9a227"
          strokeWidth="3.5"
          strokeLinejoin="round"
          fill="#12131d"
        />
        {/* Inner Hexagon Outline */}
        <polygon
          points="50,11 84,30 84,70 50,89 16,70 16,30"
          stroke="#c9a227"
          strokeWidth="1"
          strokeOpacity="0.35"
          strokeLinejoin="round"
        />

        {/* Imperial Crown Crest */}
        {/* Crown base */}
        <path
          d="M30 68 H70 L68 73 H32 Z"
          fill="#c9a227"
          stroke="#d4af37"
          strokeWidth="1"
        />
        {/* Crown band jewels */}
        <circle cx="38" cy="70.5" r="1.5" fill="#0a0a0f" />
        <circle cx="50" cy="70.5" r="1.8" fill="#0a0a0f" />
        <circle cx="62" cy="70.5" r="1.5" fill="#0a0a0f" />

        {/* Crown main body */}
        <path
          d="M30 67 L27 42 L40 54 L50 32 L60 54 L73 42 L70 67 Z"
          fill="#c9a227"
          stroke="#d4af37"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Crown peak orbs */}
        <circle cx="27" cy="40" r="2.5" fill="#d4af37" />
        <circle cx="50" cy="30" r="3.2" fill="#fef08a" />
        <circle cx="73" cy="40" r="2.5" fill="#d4af37" />

        {/* Central sovereign cross */}
        <line x1="50" y1="20" x2="50" y2="28" stroke="#fef08a" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="47" y1="23" x2="53" y2="23" stroke="#fef08a" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  );
};
