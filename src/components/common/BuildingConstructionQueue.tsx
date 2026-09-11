import React from 'react';
import { useGameStore } from '../../store/gameStore.js';
import { ROLE_LABELS } from '../../types.js';
import { DEVELOPMENT_ACTIONS } from '../../data/actions.js';
import {
  GameIconInfrastructure,
  GameIconEnergy,
  GameIconTechnology,
  GameIconFood,
  GameIconTreasury,
  GameIconReputation,
} from '../icons/GameIcons.js';
import { GameLoadingSpinner } from './GameLoadingSpinner.js';
import { Hammer, Clock, Zap, CheckCircle2 } from 'lucide-react';

interface BuildingConstructionQueueProps {
  className?: string;
  compact?: boolean;
}

export const BuildingConstructionQueue: React.FC<BuildingConstructionQueueProps> = ({
  className = '',
  compact = false,
}) => {
  const { getCurrentTeam } = useGameStore();
  const currentTeam = getCurrentTeam();

  if (!currentTeam) return null;

  const activeOperations = (currentTeam.activeProjects || []).map((proj) => {
    const action = DEVELOPMENT_ACTIONS.find(a => a.id === proj.actionId);
    if (!action) return null;
    const progressPercent = Math.min(100, Math.max(0, 100 - (proj.remainingSeconds / proj.durationSeconds) * 100));
    
    return {
      id: proj.id,
      actionTitle: action.title,
      category: action.category || 'General',
      role: action.role,
      playerName: 'Cabinet Directive', // Placeholder since we don't store author in ActiveProject
      remainingSeconds: proj.remainingSeconds,
      progressPercent,
      statEffects: action.statEffects,
    };
  }).filter(Boolean) as any[];

  const getCategoryIcon = (category: string, actionTitle: string = '') => {
    const titleLower = actionTitle.toLowerCase();
    if (titleLower.includes('agri') || titleLower.includes('food') || titleLower.includes('farm') || titleLower.includes('grain')) {
      return <GameIconFood className="w-8 h-8 shrink-0" />;
    }
    if (titleLower.includes('energy') || titleLower.includes('grid') || titleLower.includes('power') || titleLower.includes('solar')) {
      return <GameIconEnergy className="w-8 h-8 shrink-0" />;
    }
    if (titleLower.includes('tech') || titleLower.includes('quantum') || titleLower.includes('cyber') || titleLower.includes('research')) {
      return <GameIconTechnology className="w-8 h-8 shrink-0" />;
    }
    if (titleLower.includes('tax') || titleLower.includes('budget') || titleLower.includes('trade') || titleLower.includes('treasury')) {
      return <GameIconTreasury className="w-8 h-8 shrink-0" />;
    }
    return <GameIconInfrastructure className="w-8 h-8 shrink-0" />;
  };

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m > 0 ? `${m}m ` : ''}${s}s`;
  };

  if (activeOperations.length === 0) {
    if (compact) return null;
    return (
      <div className={`p-3 bg-[#0c0d15] border border-[#1d202d] rounded-xl flex items-center justify-between text-xs text-[#8089a0] ${className}`}>
        <div className="flex items-center gap-2">
          <Hammer className="w-4 h-4 text-[#c9a227]/70" />
          <span className="font-mono font-medium text-slate-300">
            Sovereign Construction Yards Idle
          </span>
          <span className="text-[#555a6d] hidden sm:inline">•</span>
          <span className="text-[#646e85] text-[11px] hidden sm:inline">
            3 concurrent project slots available for deployment
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400/80 bg-emerald-950/30 border border-emerald-800/40 px-2 py-0.5 rounded-md">
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
          <span>YARDS READY</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-[#0f101a] border border-[#c9a227]/30 rounded-2xl p-4 shadow-[0_4px_24px_rgba(0,0,0,0.4)] relative overflow-hidden ${className}`}>
      {/* Golden Blueprint Aura */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#c9a227] to-transparent" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#212433]">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#c9a227]/10 border border-[#c9a227]/30 flex items-center justify-center">
            <Hammer className="w-4 h-4 text-[#d4af37] animate-pulse" />
          </div>
          <div>
            <h4 className="text-xs font-bold font-serif-heading text-[#f3e5ab] uppercase tracking-wider flex items-center gap-2">
              <span>Active Sovereign Construction</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#c9a227]/20 border border-[#c9a227]/40 text-[#f5d77f]">
                {activeOperations.length}/3 Yards Active
              </span>
            </h4>
            <p className="text-[10px] text-[#8b93a6]">
              Real-time national megaprojects and ministerial directives under construction
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#d4af37]">
          <GameLoadingSpinner size="xs" />
          <span>BUILDING TIMER ACTIVE</span>
        </div>
      </div>

      {/* Operations List */}
      <div className="space-y-3">
        {activeOperations.map((op) => {
          const progress = Math.min(100, Math.max(0, op.progressPercent || 0));
          const remaining = Math.max(0, op.remainingSeconds || 0);

          return (
            <div
              key={op.id}
              className="p-3 bg-[#141624] border border-[#262a3f] rounded-xl hover:border-[#c9a227]/40 transition-all shadow-inner"
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-3">
                  <div className="p-1 rounded-lg bg-[#0b0c13] border border-[#2b3047] shadow-sm">
                    {getCategoryIcon(op.category, op.actionTitle)}
                  </div>
                  <div>
                    <span className="text-sm font-bold text-slate-100 block font-serif-heading leading-tight">
                      {op.actionTitle}
                    </span>
                    <span className="text-[10px] font-mono text-[#8b93a6] flex items-center gap-1 mt-0.5">
                      <span className="text-[#c9a227]">
                        {ROLE_LABELS[op.role] || 'Cabinet'}
                      </span>
                      <span>•</span>
                      <span>Author: {op.playerName}</span>
                    </span>
                  </div>
                </div>

                {/* Live Countdown Timer Badge */}
                <div className="flex flex-col items-end shrink-0">
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0b0c13] border border-[#c9a227]/40 text-[#f5d77f] shadow-inner font-mono text-xs font-bold">
                    <Clock className="w-3.5 h-3.5 text-[#c9a227] animate-spin" style={{ animationDuration: '3s' }} />
                    <span>{formatTimer(remaining)}</span>
                  </div>
                  <span className="text-[9px] font-mono text-[#8b93a6] mt-0.5">
                    {progress}% Complete
                  </span>
                </div>
              </div>

              {/* Progress Bar with Construction Striping */}
              <div className="w-full bg-[#0b0c14] border border-[#23273a] rounded-full h-2.5 overflow-hidden relative">
                <div
                  className="h-full bg-gradient-to-r from-[#997718] via-[#e5be42] to-[#ffd700] rounded-full transition-all duration-1000 ease-linear relative"
                  style={{ width: `${progress}%` }}
                >
                  {/* Subtle animated highlight gleam */}
                  <div className="absolute inset-0 bg-white/20 animate-pulse" />
                </div>
              </div>

              {/* Projected Yield & Stat Effects */}
              {op.statEffects && Object.keys(op.statEffects).length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 mt-2 pt-1.5 border-t border-[#1d2133] text-[10px] text-[#8b93a6] font-mono">
                  <span className="text-[#c9a227] flex items-center gap-1">
                    <Zap className="w-2.5 h-2.5" />
                    Dividend on completion:
                  </span>
                  {op.statEffects && Object.keys(op.statEffects).length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                      {Object.entries(op.statEffects).map(([k, v]) => (
                        <span key={k} className="px-2 py-0.5 rounded bg-[#141624] text-emerald-400 font-mono border border-emerald-900/30">
                          +{v} {k.toUpperCase()}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
