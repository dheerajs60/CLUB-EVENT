import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { WORLD_THREAT_CRISIS } from '../data/crises.js';
import { 
  ShieldAlert, 
  Coins, 
  Vote, 
  Check, 
  X, 
  Globe2, 
  Zap, 
  Cpu, 
  AlertTriangle, 
  Trophy,
  Landmark
} from 'lucide-react';
import {
  GameIconTreasury,
  GameIconTechnology,
  GameIconEnergy,
  GameIconReputation,
  GameIconThreat,
} from './icons/GameIcons.js';

export const WorldThreatView: React.FC = () => {
  const {
    currentUser,
    getCurrentTeam,
    teams,
    gameState,
    resolutions,
    contributeWorld,
    voteResolution,
  } = useGameStore();

  const myTeam = getCurrentTeam();
  const [customTreasury, setCustomTreasury] = useState(25);
  const [submittingContribute, setSubmittingContribute] = useState(false);
  const [votingResId, setVotingResId] = useState<string | null>(null);

  if (!myTeam || !currentUser || !gameState) return null;

  const isPrimeMinister = currentUser.role === 'PRIME_MINISTER';
  const threatMeter = gameState.threatMeter;

  const handleQuickContribute = async (treasury: number, tech: number = 0, energy: number = 0) => {
    setSubmittingContribute(true);
    await contributeWorld(treasury, tech, energy);
    setSubmittingContribute(false);
  };

  const handleVote = async (resolutionId: string, vote: 'FOR' | 'AGAINST') => {
    setVotingResId(resolutionId);
    await voteResolution(resolutionId, vote);
    setVotingResId(null);
  };

  // Sort teams by global fund contribution
  const sortedContributors = [...teams].sort(
    (a, b) => b.globalFundContribution - a.globalFundContribution
  );

  return (
    <div className="space-y-6">
      {/* 1. Catastrophic World Threat & Planetary Meter */}
      <div className="rounded-3xl border border-rose-800/80 bg-gradient-to-b from-rose-950/60 to-slate-950 p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-rose-900/60">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-900/80 border border-rose-700 text-rose-200 text-xs font-bold uppercase tracking-wider mb-2">
              <AlertTriangle className="w-3.5 h-3.5 animate-pulse" />
              Existential Planetary Crisis
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              {WORLD_THREAT_CRISIS.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl mt-1.5 leading-relaxed">
              {WORLD_THREAT_CRISIS.briefing}
            </p>
          </div>

          {/* Large Threat Percentage Indicator */}
          <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 sm:p-6 text-center shrink-0 shadow-inner">
            <span className="text-xs uppercase font-bold text-slate-400 block mb-1">
              Global Threat Meter
            </span>
            <div
              className={`text-4xl sm:text-5xl font-mono font-black tracking-tight ${
                threatMeter > 65
                  ? 'text-rose-400 animate-pulse'
                  : threatMeter > 35
                  ? 'text-amber-400'
                  : 'text-emerald-400'
              }`}
            >
              {threatMeter}%
            </div>
            <span className="text-[10px] font-bold uppercase text-slate-400 block mt-1">
              {threatMeter > 65 ? 'CRITICAL RISK' : threatMeter > 35 ? 'ELEVATED DANGER' : 'STABILIZING'}
            </span>
          </div>
        </div>

        {/* Threat Meter Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
            <span>Universal Cataclysm Threshold</span>
            <span>Offset via Sovereign Capital & Tech Defenses</span>
          </div>
          <div className="w-full bg-slate-900 rounded-full h-4 overflow-hidden p-0.5 border border-slate-800 shadow-inner">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                threatMeter > 65
                  ? 'bg-gradient-to-r from-amber-500 to-rose-600'
                  : threatMeter > 35
                  ? 'bg-gradient-to-r from-emerald-500 to-amber-500'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, threatMeter))}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400 italic text-right">
            Every 10 minutes, the solar tempest escalates Threat by +3% unless neutralized by global fund deployments.
          </p>
        </div>
      </div>

      {/* 2. UN Global Threat Mitigation Fund Terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Contribution Terminal */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-950 border border-amber-500/40 text-amber-400">
                <GameIconTreasury className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Sovereign Global Fund Contribution</h3>
                <p className="text-xs text-slate-400">
                  Pool Treasury reserves to finance planetary orbital shields.
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Fund Pool</span>
              <span className="font-mono text-xl font-black text-amber-400">
                ${gameState.globalFund}B
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400 font-medium">Your Nation's Cumulative Gift:</span>
              <span className="font-mono font-bold text-emerald-400">
                ${myTeam.globalFundContribution}B Contributed
              </span>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400 font-medium">Available Treasury:</span>
              <span className="font-mono font-bold text-white">
                ${myTeam.stats.treasury}B
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-2">
              <button
                type="button"
                id="contribute_10b_btn"
                disabled={submittingContribute || myTeam.stats.treasury < 10}
                onClick={() => handleQuickContribute(10)}
                className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs border border-slate-700 transition-all disabled:opacity-50 cursor-pointer"
              >
                +$10B Cash
                <span className="block text-[10px] text-slate-400 font-normal mt-0.5">-1.0% Threat</span>
              </button>

              <button
                type="button"
                id="contribute_25b_btn"
                disabled={submittingContribute || myTeam.stats.treasury < 25}
                onClick={() => handleQuickContribute(25)}
                className="py-2.5 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs shadow-md shadow-amber-950 transition-all disabled:opacity-50 cursor-pointer"
              >
                +$25B Cash
                <span className="block text-[10px] text-slate-950/80 font-bold mt-0.5">-2.5% Threat</span>
              </button>

              <button
                type="button"
                id="contribute_50b_btn"
                disabled={submittingContribute || myTeam.stats.treasury < 50}
                onClick={() => handleQuickContribute(50)}
                className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs border border-slate-700 transition-all disabled:opacity-50 cursor-pointer"
              >
                +$50B Cash
                <span className="block text-[10px] text-slate-400 font-normal mt-0.5">-5.0% Threat</span>
              </button>
            </div>

            {/* Non-cash contributions (Tech & Energy) */}
            <div className="pt-3 border-t border-slate-800 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={submittingContribute || myTeam.stats.technology < 10}
                onClick={() => handleQuickContribute(0, 10, 0)}
                className="py-2 px-3 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-800 text-cyan-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <GameIconTechnology className="w-4 h-4" />
                Commit 10 Tech Patents
              </button>

              <button
                type="button"
                disabled={submittingContribute || myTeam.stats.energy < 12}
                onClick={() => handleQuickContribute(0, 0, 12)}
                className="py-2 px-3 rounded-xl bg-yellow-950/80 hover:bg-yellow-900 border border-yellow-800 text-yellow-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <GameIconEnergy className="w-4 h-4" />
                Commit 12 Energy Power
              </button>
            </div>
          </div>
        </div>

        {/* Right: National Contributions Leaderboard */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <GameIconReputation className="w-4 h-4" />
                Universal Contribution Honor Roll
              </h3>
              <span className="text-xs text-slate-400 font-mono">Live Audit</span>
            </div>

            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {sortedContributors.map((t, idx) => (
                <div
                  key={t.id}
                  className={`p-2.5 rounded-xl border text-xs flex items-center justify-between ${
                    t.id === myTeam.id
                      ? 'bg-cyan-950/60 border-cyan-500/60 text-cyan-200 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-slate-500 w-4">#{idx + 1}</span>
                    <span>{t.name}</span>
                    {t.id === myTeam.id && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-cyan-900 text-cyan-300">You</span>
                    )}
                  </div>
                  <span className="font-mono font-bold text-amber-400">
                    ${t.globalFundContribution}B
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-slate-400 pt-3 border-t border-slate-800">
            Top contributor earns the coveted <strong className="text-amber-300">Global Hero Award</strong> at summit conclusion.
          </p>
        </div>
      </div>

      {/* 3. Global Council Chamber (PM Votes on Fund Allocation) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-7 shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <Vote className="w-5 h-5 text-indigo-400" />
              <h3 className="text-lg font-bold text-white">
                Global Council Chamber — Sovereign Treaties
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              All Prime Ministers vote on binding multilateral fund allocation treaties. Simple majority required.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Your Voting Rights:</span>
            {isPrimeMinister ? (
              <span className="font-bold text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-full border border-emerald-800">
                Authorized (Prime Minister)
              </span>
            ) : (
              <span className="font-semibold text-slate-400 bg-slate-800 px-2.5 py-1 rounded-full">
                Observer (Consult your PM)
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {resolutions.map((res) => {
            const hasVotedFor = res.votesFor.includes(myTeam.id);
            const hasVotedAgainst = res.votesAgainst.includes(myTeam.id);
            const totalVotes = res.votesFor.length + res.votesAgainst.length;
            const majorityNeeded = Math.floor(teams.length / 2) + 1;
            const isPassed = res.status === 'PASSED';
            const isRejected = res.status === 'REJECTED';

            return (
              <div
                key={res.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between transition-all ${
                  isPassed
                    ? 'bg-emerald-950/40 border-emerald-500 ring-2 ring-emerald-500/60'
                    : isRejected
                    ? 'bg-slate-950 border-slate-800 opacity-60'
                    : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h4 className="text-sm font-bold text-white leading-snug">
                      {res.title}
                    </h4>
                    <span
                      className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        isPassed
                          ? 'bg-emerald-900 text-emerald-300 border-emerald-700'
                          : isRejected
                          ? 'bg-rose-900 text-rose-300 border-rose-700'
                          : 'bg-indigo-950 text-indigo-300 border-indigo-800'
                      }`}
                    >
                      {res.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 mb-3 leading-relaxed">
                    {res.description}
                  </p>

                  <div className="space-y-2 mb-4 bg-slate-900/90 p-3 rounded-xl border border-slate-800 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Required Global Fund:</span>
                      <span className="font-mono font-bold text-amber-400">
                        ${res.requiredGlobalFund}B
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Threat Reduction:</span>
                      <span className="font-mono font-bold text-emerald-400">
                        -{res.threatReduction}%
                      </span>
                    </div>

                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Council Votes:</span>
                      <span className="font-mono font-bold text-white">
                        {res.votesFor.length} For / {res.votesAgainst.length} Against ({majorityNeeded} needed)
                      </span>
                    </div>
                  </div>
                </div>

                {!isPassed && !isRejected && isPrimeMinister ? (
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      disabled={votingResId === res.id}
                      onClick={() => handleVote(res.id, 'FOR')}
                      className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1 transition-all cursor-pointer ${
                        hasVotedFor
                          ? 'bg-emerald-600 text-white ring-2 ring-emerald-400'
                          : 'bg-slate-800 hover:bg-emerald-950 text-slate-200 hover:text-emerald-300 border border-slate-700'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      Vote Yes
                    </button>

                    <button
                      type="button"
                      disabled={votingResId === res.id}
                      onClick={() => handleVote(res.id, 'AGAINST')}
                      className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1 transition-all cursor-pointer ${
                        hasVotedAgainst
                          ? 'bg-rose-600 text-white ring-2 ring-rose-400'
                          : 'bg-slate-800 hover:bg-rose-950 text-slate-200 hover:text-rose-300 border border-slate-700'
                      }`}
                    >
                      <X className="w-3.5 h-3.5" />
                      Vote No
                    </button>
                  </div>
                ) : (
                  <div className="text-center py-2 text-xs font-semibold text-slate-400 bg-slate-900 rounded-xl">
                    {isPassed
                      ? '✓ Resolution Implemented'
                      : isRejected
                      ? '✗ Failed by Council Vote'
                      : 'Voting restricted to Prime Ministers'}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
