import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { HexagonLogo } from './HexagonLogo.js';
import { ROLE_LABELS, ROLE_DESCRIPTIONS, Role } from '../types.js';
import { 
  Wheat, 
  Factory, 
  Stethoscope, 
  ShieldAlert, 
  Clock, 
  Radio, 
  ArrowLeft,
  XCircle,
  AlertOctagon,
  Sparkles,
  Users
} from 'lucide-react';
import {
  GameIconFood,
  GameIconEnergy,
  GameIconTechnology,
  GameIconTreasury,
  GameIconInfrastructure,
  GameIconHappiness,
  GameIconPopulation,
} from './icons/GameIcons.js';
import { GameLoadingSpinner } from './common/GameLoadingSpinner.js';

export const WaitingApprovalView: React.FC = () => {
  const { 
    pendingMinisterRequest, 
    cancelMinisterRequest, 
    isConnected,
    teams,
  } = useGameStore();

  const [timeElapsed, setTimeElapsed] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!pendingMinisterRequest) return null;

  const activeTeam = teams.find((t) => t.id === pendingMinisterRequest.teamId);

  const roleIcons: Record<Role, any> = {
    PRIME_MINISTER: HexagonLogo,
    FINANCE_MINISTER: GameIconTreasury,
    HEALTH_ENVIRONMENT_MINISTER: GameIconHappiness,
    INFRASTRUCTURE_TRANSPORT_MINISTER: GameIconInfrastructure,
    MINISTER_AGRI: GameIconFood,
    MINISTER_INDUSTRY: GameIconEnergy,
    MINISTER_TECH: GameIconTechnology,
    STATE_NORTH_MINISTER: GameIconFood,
    STATE_COAST_MINISTER: GameIconInfrastructure,
    STATE_HEARTLAND_MINISTER: GameIconTechnology,
    UNASSIGNED: GameIconPopulation,
  };

  const RoleIcon = roleIcons[pendingMinisterRequest.role] || ShieldAlert;
  const isRejected = pendingMinisterRequest.status === 'REJECTED';

  const formatElapsed = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] bg-regal-stars text-[#8b93a6] flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-xl w-full space-y-8">
        {/* Crest & Title */}
        <div className="text-center space-y-3">
          <HexagonLogo size="lg" showGlow={!isRejected} className="mx-auto" />
          <h1 className="text-2xl sm:text-3xl font-bold tracking-widest text-[#d4af37] font-serif-heading uppercase">
            {isRejected ? 'Application Declined' : 'Chamber of Sovereign Ratification'}
          </h1>
          <p className="text-xs uppercase tracking-[0.2em] text-[#8b93a6]">
            {activeTeam?.name || pendingMinisterRequest.teamName} • Diplomatic Credentials Pending
          </p>
        </div>

        {/* Central Regal Card */}
        <div className="bg-[#12131c] border border-[#c9a227]/30 rounded-2xl p-6 sm:p-8 shadow-[0_8px_32px_rgba(0,0,0,0.8)] relative overflow-hidden backdrop-blur-md">
          {/* Subtle gold accent top border */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#c9a227] to-transparent" />

          {isRejected ? (
            <div className="text-center space-y-6">
              <div className="w-16 h-16 rounded-full bg-rose-950/40 border border-rose-500/40 flex items-center justify-center mx-auto text-rose-400">
                <AlertOctagon className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-slate-100 font-serif-heading">
                  Decree of Rejection Issued
                </h3>
                <p className="text-sm text-[#8b93a6] leading-relaxed">
                  The Prime Minister of <span className="text-slate-200 font-semibold">{pendingMinisterRequest.teamName}</span> has declined the ministerial petition for <span className="text-[#d4af37] font-semibold">{ROLE_LABELS[pendingMinisterRequest.role]}</span>.
                </p>
              </div>

              <button
                type="button"
                onClick={cancelMinisterRequest}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-[#c9a227]/40 bg-[#171926] text-[#d4af37] text-xs font-bold uppercase tracking-widest hover:border-[#c9a227] hover:bg-[#1f2233] transition-all cursor-pointer shadow-lg"
              >
                <ArrowLeft className="w-4 h-4" />
                Return to Summit Entrance
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Status Banner */}
              <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#171926] border border-[#c9a227]/20">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#c9a227] animate-ping" />
                  <span className="text-xs font-bold uppercase tracking-widest text-[#d4af37]">
                    Awaiting Prime Minister Decree
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-mono text-[#8b93a6]">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{formatElapsed(timeElapsed)}</span>
                </div>
              </div>

              {/* Delegate & Portfolio Details */}
              <div className="border-t border-b border-[#232533] py-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-[#8b93a6]">Representative</span>
                  <span className="text-sm font-semibold text-slate-100">{pendingMinisterRequest.playerName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-[#8b93a6]">Sovereign State</span>
                  <span className="text-sm font-semibold text-slate-100 font-mono">
                    {pendingMinisterRequest.teamName} ({pendingMinisterRequest.teamCode})
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-[#8b93a6]">Applied Portfolio</span>
                  <div className="flex items-center gap-1.5 text-[#d4af37] font-semibold text-sm">
                    <RoleIcon className="w-4 h-4 text-[#c9a227]" />
                    <span>{ROLE_LABELS[pendingMinisterRequest.role]}</span>
                  </div>
                </div>
              </div>

              {/* Protocol mandate note */}
              <div className="space-y-2 text-xs text-[#8b93a6] leading-relaxed bg-[#0a0a0f]/80 p-4 rounded-xl border border-[#232533]">
                <div className="flex items-center gap-1.5 text-[#d4af37] font-semibold tracking-wider uppercase text-[11px]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Constitutional Protocol</span>
                </div>
                <p>
                  {ROLE_DESCRIPTIONS[pendingMinisterRequest.role]}
                </p>
                <p className="pt-2 text-[11px] text-[#8b93a6]/80 italic border-t border-[#1d1f2d]">
                  Access to sovereign reserves and ministry controls requires formal approval by the Prime Minister. Your terminal will automatically synchronize and unlock upon ratification.
                </p>
              </div>

              {/* Live Sync Indicator & Actions */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                <div className="flex items-center gap-2 text-xs text-[#8b93a6]">
                  <Radio className={`w-3.5 h-3.5 ${isConnected ? 'text-emerald-400 animate-pulse' : 'text-rose-400'}`} />
                  <span>{isConnected ? 'Real-Time Telemetry Connected' : 'Synchronizing...'}</span>
                </div>

                <button
                  type="button"
                  id="withdraw_request_btn"
                  onClick={cancelMinisterRequest}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#2e3144] text-[#8b93a6] hover:text-slate-200 hover:border-slate-600 bg-transparent text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer"
                >
                  <XCircle className="w-4 h-4" />
                  Withdraw Application
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footnote */}
        <p className="text-center text-[11px] text-[#555a6d] font-mono">
          Global Governance Crisis • Multi-Role State Authority Protocol
        </p>
      </div>
    </div>
  );
};
