import React from 'react';
import { useGameStore } from '../store/gameStore.js';
import { Trophy, X, Medal, Shield, Award } from 'lucide-react';

export const LeaderboardModal: React.FC = () => {
  const { 
    isLeaderboardOpen, 
    setLeaderboardOpen, 
    scores, 
    awards,
    teams 
  } = useGameStore();

  if (!isLeaderboardOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#000000]/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#12131c] border border-[#c9a227]/40 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-[0_16px_50px_rgba(0,0,0,0.9)] overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-[#232533] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#1c1f2d] border border-[#c9a227]/40 text-[#d4af37]">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100 font-serif-heading tracking-wide uppercase">
                Summit Global Standings
              </h3>
              <p className="text-xs text-[#8b93a6]">Authoritative multilateral performance metrics</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLeaderboardOpen(false)}
            className="p-1.5 rounded-lg text-[#8b93a6] hover:text-slate-200 hover:bg-[#1a1c2a] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {scores.length === 0 ? (
            <div className="text-center py-12 text-xs text-[#555b70]">
              Score calculations initialize upon commencement of crisis operations.
            </div>
          ) : (
            <div className="space-y-2.5">
              {scores.map((sc, idx) => {
                const team = teams.find(t => t.id === sc.teamId);
                const isTop3 = idx < 3;

                return (
                  <div
                    key={sc.teamId}
                    className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                      idx === 0
                        ? 'bg-[#1a1c2b] border-[#c9a227] shadow-[0_0_15px_rgba(201,162,39,0.15)]'
                        : isTop3
                        ? 'bg-[#151624] border-[#34384d]'
                        : 'bg-[#0a0a0f] border-[#1d1f2b]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-6 text-center font-mono font-bold text-sm ${
                        idx === 0 ? 'text-[#d4af37]' : idx === 1 ? 'text-slate-300' : idx === 2 ? 'text-amber-600' : 'text-[#555a6d]'
                      }`}>
                        #{idx + 1}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-100 font-serif-heading">{sc.teamName}</span>
                          {team && (
                            <span className="px-1.5 py-0.2 rounded bg-[#0a0a0f] border border-[#242636] text-[10px] font-mono text-[#d4af37]">
                              {team.code}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#8b93a6] flex items-center gap-3 mt-0.5 font-mono">
                          <span>GDP: {sc.gdpScore}</span>
                          <span>Crisis: {sc.crisisScore}</span>
                          <span>Happiness: {sc.happinessScore}</span>
                          <span>Diplomacy: {sc.diplomacyScore}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-base font-bold font-mono text-[#d4af37]">
                        {sc.totalScore}
                      </span>
                      <span className="text-[10px] text-[#555b70] block uppercase tracking-wider">PTS</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Awards section if present */}
          {awards && (
            <div className="pt-4 border-t border-[#232533] space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-widest text-[#d4af37] font-serif-heading">
                Special Summit Laurels
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="p-3 rounded-lg bg-[#0a0a0f] border border-[#232533]">
                  <span className="text-[#8b93a6] block text-[10px] uppercase">Best Sovereign Nation</span>
                  <span className="font-bold text-slate-100 font-serif-heading">{awards.bestNation?.teamName || 'Pending'}</span>
                  <p className="text-[10px] text-[#555a6d] mt-1">{awards.bestNation?.reason}</p>
                </div>
                <div className="p-3 rounded-lg bg-[#0a0a0f] border border-[#232533]">
                  <span className="text-[#8b93a6] block text-[10px] uppercase">Economic Powerhouse</span>
                  <span className="font-bold text-slate-100 font-serif-heading">{awards.economicPowerhouse?.teamName || 'Pending'}</span>
                  <p className="text-[10px] text-[#555a6d] mt-1">{awards.economicPowerhouse?.reason}</p>
                </div>
                <div className="p-3 rounded-lg bg-[#0a0a0f] border border-[#232533]">
                  <span className="text-[#8b93a6] block text-[10px] uppercase">People's Government</span>
                  <span className="font-bold text-slate-100 font-serif-heading">{awards.peoplesGovernment?.teamName || 'Pending'}</span>
                  <p className="text-[10px] text-[#555a6d] mt-1">{awards.peoplesGovernment?.reason}</p>
                </div>
                <div className="p-3 rounded-lg bg-[#0a0a0f] border border-[#232533]">
                  <span className="text-[#8b93a6] block text-[10px] uppercase">Global Hero</span>
                  <span className="font-bold text-slate-100 font-serif-heading">{awards.globalHero?.teamName || 'Pending'}</span>
                  <p className="text-[10px] text-[#555a6d] mt-1">{awards.globalHero?.reason}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
