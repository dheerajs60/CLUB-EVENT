import React from 'react';
import { useActionTimers } from '../../hooks/useActionTimers.js';
import { Hammer, Clock } from 'lucide-react';
import { GameLoadingSpinner } from './GameLoadingSpinner.js';

interface ActionCardBuildingIndicatorProps {
  actionId: string;
}

export const ActionCardBuildingIndicator: React.FC<ActionCardBuildingIndicatorProps> = ({ actionId }) => {
  const { isBuilding, buildingRemaining, buildingProgress, isCooldown, cooldownRemaining } = useActionTimers(actionId);

  if (isBuilding) {
    return (
      <div className="mb-3 p-2.5 rounded-xl bg-[#0e101a] border border-[#c9a227]/50 shadow-inner">
        <div className="flex items-center justify-between text-[11px] font-mono text-[#f5d77f] mb-1">
          <span className="flex items-center gap-1.5 font-bold">
            <Hammer className="w-3.5 h-3.5 text-[#c9a227] animate-pulse" />
            Under Construction
          </span>
          <span className="font-bold text-[#ffd700]">{buildingRemaining}s ({buildingProgress}%)</span>
        </div>
        <div className="w-full bg-[#1a1d2e] rounded-full h-2 overflow-hidden relative">
          <div
            className="bg-gradient-to-r from-[#997718] via-[#e5be42] to-[#ffd700] h-full rounded-full transition-all duration-1000 ease-linear"
            style={{ width: `${buildingProgress}%` }}
          />
        </div>
      </div>
    );
  }

  if (isCooldown) {
    return (
      <div className="mb-2.5 px-2.5 py-1.5 rounded-lg bg-[#161208] border border-amber-600/30 flex items-center justify-between text-[11px] font-mono text-amber-300">
        <span className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '4s' }} />
          <span>Directive Cooldown</span>
        </span>
        <span className="font-bold">{cooldownRemaining}s remaining</span>
      </div>
    );
  }

  return null;
};

interface ActionButtonStateProps {
  actionId: string;
  isApplied: boolean;
  disabled: boolean;
  isSubmitting: boolean;
  onClick: () => void;
  costAp?: number;
  costTreasury?: number;
  id?: string;
  className?: string;
  executionLabel?: string;
}

export const ActionCardButton: React.FC<ActionButtonStateProps> = ({
  actionId,
  isApplied,
  disabled,
  isSubmitting,
  onClick,
  id,
  className = '',
  executionLabel = 'Authorize & Construct',
}) => {
  const { isBuilding, buildingRemaining, isCooldown, cooldownRemaining } = useActionTimers(actionId);

  const isCardDisabled = disabled || isBuilding || isCooldown || isSubmitting || isApplied;

  if (isSubmitting) {
    return (
      <button
        type="button"
        disabled
        className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-[#1b1e2c] border border-[#c9a227]/40 text-[#f5d77f] flex items-center justify-center gap-2 cursor-wait ${className}`}
      >
        <GameLoadingSpinner size="xs" />
        <span>Deploying Directive...</span>
      </button>
    );
  }

  if (isBuilding) {
    return (
      <button
        type="button"
        disabled
        className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-[#141624] border border-[#c9a227]/50 text-[#f5d77f] flex items-center justify-center gap-2 cursor-not-allowed ${className}`}
      >
        <GameLoadingSpinner size="xs" color="gold" />
        <span>Constructing • {buildingRemaining}s Left</span>
      </button>
    );
  }

  if (isCooldown) {
    return (
      <button
        type="button"
        disabled
        className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-[#161208] border border-amber-700/40 text-amber-400/80 flex items-center justify-center gap-2 cursor-not-allowed ${className}`}
      >
        <Clock className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '4s' }} />
        <span>Cooldown • {cooldownRemaining}s</span>
      </button>
    );
  }

  if (isApplied) {
    return (
      <button
        type="button"
        disabled
        className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-emerald-950/40 text-emerald-400 border border-emerald-800/40 cursor-not-allowed ${className}`}
      >
        Enacted & Operational
      </button>
    );
  }

  return (
    <button
      type="button"
      id={id}
      disabled={isCardDisabled}
      onClick={onClick}
      className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wide transition-all ${
        isApplied
          ? 'bg-[#181a28] border border-[#2d3148] text-[#8b93a6] opacity-50'
          : disabled
          ? 'bg-[#181a28] border border-[#2d3148] text-[#8b93a6] cursor-not-allowed'
          : 'bg-[#12131c] border border-[#c9a227]/40 text-[#c9a227] hover:bg-[#1a1c29] hover:border-[#c9a227] hover:shadow-[0_0_15px_rgba(201,162,39,0.15)] shadow-[0_0_10px_rgba(0,0,0,0.5)] cursor-pointer'
      } ${className}`}
    >
      {isApplied ? 'Directive Completed' : executionLabel}
    </button>
  );
};
