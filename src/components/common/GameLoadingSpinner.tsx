import React from 'react';

interface GameLoadingSpinnerProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
  color?: 'gold' | 'cyan' | 'emerald';
}

export const GameLoadingSpinner: React.FC<GameLoadingSpinnerProps> = ({
  size = 'md',
  label,
  className = '',
  color = 'gold',
}) => {
  const sizeMap = {
    xs: 'w-3.5 h-3.5',
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-10 h-10',
  };

  const ringColors = {
    gold: 'border-[#c9a227]/20 border-t-[#d4af37] border-r-[#f5d77f]',
    cyan: 'border-cyan-500/20 border-t-cyan-400 border-r-cyan-300',
    emerald: 'border-emerald-500/20 border-t-emerald-400 border-r-emerald-300',
  };

  const coreColors = {
    gold: 'bg-[#d4af37]',
    cyan: 'bg-cyan-400',
    emerald: 'bg-emerald-400',
  };

  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      <div className={`relative ${sizeMap[size]} shrink-0 flex items-center justify-center`}>
        {/* Outer Rotating Halo */}
        <div
          className={`absolute inset-0 rounded-full border-2 ${ringColors[color]} animate-spin`}
          style={{ animationDuration: '0.9s' }}
        />
        {/* Subtle Pulse Core */}
        <div
          className={`w-1.5 h-1.5 rounded-full ${coreColors[color]} animate-ping opacity-75`}
        />
      </div>
      {label && (
        <span className="text-xs font-mono font-medium tracking-wide text-slate-300">
          {label}
        </span>
      )}
    </div>
  );
};
