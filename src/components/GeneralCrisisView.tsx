import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { GENERAL_CRISES_POOL } from '../data/crises.js';
import { StatCard } from './StatCard.js';
import { Role, ROLE_LABELS, CountryStats } from '../types.js';
import { 
  AlertTriangle, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  Clock, 
  TrendingDown, 
  FileText,
  Activity,
  Layers
} from 'lucide-react';

export const GeneralCrisisView: React.FC = () => {
  const { currentUser, getCurrentTeam, respondCrisis } = useGameStore();
  const team = getCurrentTeam();
  const [submittingOptionId, setSubmittingOptionId] = useState<string | null>(null);

  if (!team || !currentUser) return null;

  const role = currentUser.role as Role;
  const activeCrisis = team.activeCrisis;

  // Find full crisis definition from pool
  const crisisDef = activeCrisis
    ? GENERAL_CRISES_POOL.find((c) => c.id === activeCrisis.crisisId) || null
    : null;

  const isRelevantMinister = activeCrisis
    ? activeCrisis.relevantRole === role || role === 'PRIME_MINISTER'
    : false;

  const handleResponse = async (optionId: string) => {
    if (!activeCrisis) return;
    setSubmittingOptionId(optionId);
    await respondCrisis(activeCrisis.crisisId, optionId);
    setSubmittingOptionId(null);
  };

  return (
    <div className="space-y-6">
      {/* Active Crisis Alert Banner */}
      {activeCrisis ? (
        <div className={`rounded-2xl border p-5 sm:p-7 shadow-2xl transition-all ${
          activeCrisis.isResolved
            ? 'bg-emerald-950/40 border-emerald-800/80'
            : 'bg-rose-950/40 border-rose-800/80 animate-pulse-slow'
        }`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider ${
                  activeCrisis.isResolved
                    ? 'bg-emerald-900 text-emerald-300 border border-emerald-700'
                    : 'bg-rose-900 text-rose-300 border border-rose-700'
                }`}>
                  {activeCrisis.isResolved ? (
                    <>
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Crisis Mitigated ({activeCrisis.mitigationRate}% Resilience)
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5 animate-bounce" />
                      Active National Shock
                    </>
                  )}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  Assigned Lead: <strong className="text-white">{ROLE_LABELS[activeCrisis.relevantRole]}</strong>
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {activeCrisis.title}
              </h2>
            </div>

            {/* Status indicator */}
            <div className="flex items-center gap-3">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-right">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Mitigation Status</span>
                <span className={`font-mono text-base font-black ${
                  activeCrisis.isResolved ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {activeCrisis.isResolved ? 'RECOVERED' : 'UNRESOLVED'}
                </span>
              </div>
            </div>
          </div>

          {/* Briefing Text */}
          <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300">
                <FileText className="w-4 h-4 text-cyan-400" />
                Intelligence & Field Briefing
              </div>
              <p className="text-sm text-slate-200 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 font-normal">
                {activeCrisis.briefing}
              </p>
            </div>

            {/* Stat Penalties Inflicted */}
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-400">
                <TrendingDown className="w-4 h-4" />
                Inflicted Sector Penalties
              </div>
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 space-y-2">
                {Object.entries(activeCrisis.penalties).map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 uppercase font-mono font-medium">{k}:</span>
                    <span className="font-mono font-bold text-rose-400 px-2 py-0.5 rounded bg-rose-950 border border-rose-900">
                      {typeof v === 'number' && v > 0 ? `-${v}` : v}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
          <Activity className="w-8 h-8 text-cyan-400 mx-auto animate-pulse" />
          <h3 className="text-lg font-bold text-white">Awaiting Crisis Assignment</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            The Game Master or scheduled timeline will trigger the General Crisis phase. Stand by at your command stations.
          </p>
        </div>
      )}

      {/* Response Action Options Menu */}
      {activeCrisis && crisisDef && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                Ministerial Response Protocols
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {isRelevantMinister
                  ? 'Your portfolio has primary executive authority to authorize this countermeasure.'
                  : `Prime Minister and ${ROLE_LABELS[activeCrisis.relevantRole]} have decision authority.`}
              </p>
            </div>

            {activeCrisis.isResolved && (
              <span className="text-xs font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-3 py-1 rounded-full">
                Protocol Ratified
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {crisisDef.responseOptions.map((opt) => {
              const isChosen = activeCrisis.chosenResponseId === opt.id;
              const canAfford = team.stats.treasury >= opt.costTreasury;
              const disabled = activeCrisis.isResolved || !canAfford || !isRelevantMinister;

              return (
                <div
                  key={opt.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between transition-all ${
                    isChosen
                      ? 'bg-emerald-950/40 border-emerald-500 ring-2 ring-emerald-400'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h4 className="text-sm font-bold text-white leading-snug">
                        {opt.title}
                      </h4>
                      <span className="shrink-0 text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                        {opt.mitigationRate}% Mitigated
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 mb-3 line-clamp-3">
                      {opt.description}
                    </p>

                    {/* Cost & Recovery Preview */}
                    <div className="space-y-2 mb-4 bg-slate-950 p-3 rounded-xl border border-slate-800/80 text-[11px]">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Treasury Cost:</span>
                        <span className="font-mono font-bold text-amber-400">
                          ${opt.costTreasury}B
                        </span>
                      </div>

                      <div className="pt-2 border-t border-slate-800">
                        <span className="text-slate-400 block mb-1">Projected Recovery:</span>
                        <div className="flex flex-wrap gap-1">
                          {Object.entries(opt.recovery).map(([k, v]) => (
                            <span
                              key={k}
                              className="font-mono font-bold text-emerald-400 bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-900"
                            >
                              +{v} {k.toUpperCase()}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={disabled || submittingOptionId === opt.id}
                    onClick={() => handleResponse(opt.id)}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                      isChosen
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-lg shadow-cyan-950'
                    }`}
                  >
                    {isChosen ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" /> Ratified Action
                      </>
                    ) : submittingOptionId === opt.id ? (
                      'Authorizing...'
                    ) : !canAfford ? (
                      'Insufficient Treasury'
                    ) : (
                      <>
                        Authorize Protocol (${opt.costTreasury}B)
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Nation's Updated Stats */}
      <div>
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 mb-3">
          Post-Incident Sovereign Balance (Live)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(Object.keys(team.stats) as (keyof CountryStats)[]).map((statKey) => (
            <StatCard
              key={statKey}
              statKey={statKey}
              value={team.stats[statKey]}
              initialValue={team.initialStats[statKey]}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
