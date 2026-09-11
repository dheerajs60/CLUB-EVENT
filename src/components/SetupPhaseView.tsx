import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { DEVELOPMENT_ACTIONS } from '../data/actions.js';
import { StatCard } from './StatCard.js';
import { Role, ROLE_LABELS, CountryStats } from '../types.js';
import { 
  Briefcase, 
  Coins, 
  Sparkles, 
  Check, 
  Users, 
  AlertCircle,
  TrendingUp,
  Award
} from 'lucide-react';
import { GameIconTreasury, GameIconGdp } from './icons/GameIcons.js';
import { BuildingConstructionQueue } from './common/BuildingConstructionQueue.js';
import { ActionCardBuildingIndicator, ActionCardButton } from './common/ActionCardBuildingIndicator.js';

export const SetupPhaseView: React.FC = () => {
  const { currentUser, getCurrentTeam, spendAction } = useGameStore();
  const team = getCurrentTeam();
  const [submittingActionId, setSubmittingActionId] = useState<string | null>(null);

  if (!team || !currentUser) return null;

  const role = currentUser.role as Role;

  // Filter actions relevant to this role or general
  const relevantActions = DEVELOPMENT_ACTIONS.filter(
    (a) => a.role === role || a.role === 'ANY'
  );
  const otherCabinetActions = DEVELOPMENT_ACTIONS.filter(
    (a) => a.role !== role && a.role !== 'ANY'
  );

  const handleSpend = async (actionId: string) => {
    setSubmittingActionId(actionId);
    await spendAction(actionId);
    setSubmittingActionId(null);
  };

  // Determine which stats to highlight based on user's portfolio
  const isHighlighted = (statKey: keyof CountryStats) => {
    if (role === 'PRIME_MINISTER') return statKey === 'treasury' || statKey === 'gdp';
    if (role === 'MINISTER_AGRI') return statKey === 'food' || statKey === 'population';
    if (role === 'MINISTER_INDUSTRY') return statKey === 'energy' || statKey === 'infrastructure';
    if (role === 'MINISTER_TECH') return statKey === 'technology' || statKey === 'happiness';
    return false;
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: National Treasury & AP Pool */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 font-mono">
              {team.zoneName}
            </span>
            <span className="text-xs text-slate-500">•</span>
            <span className="text-xs text-slate-400 font-mono">CODE: {team.code}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2">
            {team.name}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Cabinet Portfolio: <strong className="text-slate-200">{ROLE_LABELS[role]}</strong>
          </p>
        </div>

        {/* Action Points & Budget Meter */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 min-w-[130px]">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Action Points</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: team.maxActionPoints }).map((_, idx) => (
                <span
                  key={idx}
                  className={`w-3 h-3 rounded-full transition-all ${
                    idx < team.actionPoints
                      ? 'bg-amber-400 shadow-md shadow-amber-500/50 scale-105'
                      : 'bg-slate-800 border border-slate-700'
                  }`}
                />
              ))}
              <span className="ml-2 font-mono font-bold text-sm text-amber-300">
                {team.actionPoints} AP
              </span>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 min-w-[140px]">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Liquid Treasury</span>
              <GameIconTreasury className="w-5 h-5" />
            </div>
            <div className="font-mono text-lg font-black text-emerald-400">
              ${team.stats.treasury}B
            </div>
          </div>
        </div>
      </div>

      {/* 8 Country Stats Grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <GameIconGdp className="w-5 h-5" />
            National Vital Indicators (8 Sectors)
          </h3>
          <span className="text-xs text-slate-400">
            Glowing cards indicate your direct portfolio responsibility
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(Object.keys(team.stats) as (keyof CountryStats)[]).map((statKey) => (
            <StatCard
              key={statKey}
              statKey={statKey}
              value={team.stats[statKey]}
              initialValue={team.initialStats[statKey]}
              highlight={isHighlighted(statKey)}
            />
          ))}
        </div>
      </div>

      {/* Cabinet Ministers Status Card */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-cyan-400" />
            National Cabinet Composition
          </h4>
          <span className="text-[11px] text-slate-500">Live Team Sync</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {(Object.keys(team.players) as Role[]).map((r) => {
            const player = team.players[r];
            const isMe = player && player.id === currentUser.id;
            return (
              <div
                key={r}
                className={`p-2.5 rounded-lg border text-xs flex items-center justify-between ${
                  isMe
                    ? 'bg-cyan-950/60 border-cyan-500/50 text-cyan-200'
                    : player
                    ? 'bg-slate-950 border-slate-800 text-slate-200'
                    : 'bg-slate-950/40 border-slate-800/40 text-slate-500'
                }`}
              >
                <div>
                  <div className="font-semibold truncate">
                    {ROLE_LABELS[r].split('of ')[1] || ROLE_LABELS[r]}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {player ? player.name : 'Vacant Seat'}
                  </div>
                </div>
                <span
                  className={`w-2 h-2 rounded-full ${
                    player ? 'bg-emerald-400' : 'bg-slate-700'
                  }`}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Construction Projects & Building Timers */}
      <BuildingConstructionQueue />

      {/* Development Choices / Action Menu */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-amber-400" />
              Strategic Development Policies ({ROLE_LABELS[role]})
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Deploy fixed budget and action points into structural investments before crises strike.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {relevantActions.map((action) => {
            const isApplied = team.appliedActionIds.includes(action.id);
            const canAffordAp = team.actionPoints >= action.costAp;
            const canAffordTreasury =
              action.costTreasury <= 0 || team.stats.treasury >= action.costTreasury;
            const disabled = isApplied || !canAffordAp || !canAffordTreasury;

            return (
              <div
                key={action.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between transition-all ${
                  isApplied
                    ? 'bg-emerald-950/30 border-emerald-800/60 opacity-90'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h4 className="text-sm font-bold text-white leading-snug">
                      {action.title}
                    </h4>
                    {isApplied ? (
                      <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-900 text-emerald-300 border border-emerald-700">
                        <Check className="w-3 h-3" /> Enacted
                      </span>
                    ) : (
                      <span className="shrink-0 font-mono text-[11px] font-semibold text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800">
                        {action.costAp} AP
                      </span>
                    )}
                  </div>

                  {/* Active Building & Cooldown Indicator */}
                  <ActionCardBuildingIndicator actionId={action.id} />

                  <p className="text-xs text-slate-300 mb-3 line-clamp-3">
                    {action.description}
                  </p>

                  {/* Stat Effects list */}
                  <div className="space-y-1 mb-4">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Policy Effects:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {action.costTreasury !== 0 && (
                        <span
                          className={`text-[11px] font-mono px-2 py-0.5 rounded ${
                            action.costTreasury > 0
                    {action.costTreasury !== 0 && (
                      <span
                        className={`inline-block text-[11px] font-mono px-2 py-0.5 rounded ${
                          action.costTreasury > 0
                            ? 'bg-rose-950/80 text-rose-300 border border-rose-800'
                            : 'bg-emerald-950/80 text-emerald-300 border border-emerald-800'
                        }`}
                      >
                        Treasury {action.costTreasury > 0 ? `-$${action.costTreasury}B` : `+$${Math.abs(action.costTreasury)}B`}
                      </span>
                    )}
                    <div className="mt-2 flex flex-wrap gap-2 text-[10px]">
                      {action.statEffects && Object.entries(action.statEffects).map(([k, v]) => (
                        <span key={k} className="px-1.5 py-0.5 rounded bg-emerald-900/20 border border-emerald-700/30 text-emerald-400 font-mono">
                          +{v} {STAT_LABELS[k as keyof CountryStats] || k}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <ActionCardButton
                  id={`enact_policy_btn_${action.id}`}
                  actionId={action.id}
                  isApplied={isApplied}
                  disabled={disabled}
                  isSubmitting={submittingActionId === action.id}
                  onClick={() => handleSpend(action.id)}
                />
              </div>
            );
          })}
        </div>

        {/* Other Ministry Initiatives Preview */}
        {otherCabinetActions.length > 0 && (
          <div className="mt-6 pt-4 border-t border-slate-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Cross-Cabinet Initiatives (Other Ministries)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-xs">
              {otherCabinetActions.map((act) => {
                const isApplied = team.appliedActionIds.includes(act.id);
                return (
                  <div
                    key={act.id}
                    className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between"
                  >
                    <div>
                      <span className="font-semibold text-slate-200 block truncate max-w-[200px]">
                        {act.title}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {ROLE_LABELS[act.role as Role]?.split('of ')[1] || act.role}
                      </span>
                    </div>
                    {isApplied ? (
                      <span className="text-[10px] text-emerald-400 font-bold">Enacted</span>
                    ) : (
                      <span className="text-[10px] text-slate-500">Available</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
