import React from 'react';
import { useGameStore } from '../../store/gameStore.js';
import { Trophy, AlertTriangle, ShieldCheck, Skull, Globe2, Activity, Award, Star, Heart, Handshake, Shield } from 'lucide-react';
import { calculateTeamScores, computeFinalAwards } from '../../utils/scoring.js';

export const PostGameView: React.FC = () => {
  const { gameState, teams, currentUser } = useGameStore();

  if (!gameState) return null;

  const isCollapse = gameState.threatMeter >= 100;

  const breakdowns = calculateTeamScores(teams);
  const awards = computeFinalAwards(teams, breakdowns);

  return (
    <div className="min-h-screen bg-[#050508] text-slate-200 p-4 md:p-8 overflow-y-auto">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header Section */}
        <div className={`p-8 rounded-3xl border-2 shadow-2xl relative overflow-hidden ${
          isCollapse ? 'bg-rose-950/20 border-rose-900/50' : 'bg-[#0a0a0f] border-[#2e3144]'
        }`}>
          {isCollapse && (
            <div className="absolute inset-0 bg-[url('/noise.png')] opacity-20 mix-blend-overlay"></div>
          )}
          
          <div className="flex flex-col items-center justify-center text-center relative z-10 space-y-6">
            {isCollapse ? (
              <Skull className="w-24 h-24 text-rose-500 animate-pulse" />
            ) : (
              <Globe2 className="w-24 h-24 text-[#d4af37]" />
            )}
            
            <div className="space-y-2">
              <h1 className={`text-4xl md:text-5xl font-black uppercase tracking-widest font-serif-heading ${
                isCollapse ? 'text-rose-500' : 'text-[#d4af37]'
              }`}>
                {isCollapse ? 'PLANETARY COLLAPSE' : 'GLOBAL SUMMIT CONCLUDED'}
              </h1>
              <p className="text-sm md:text-base text-[#8b93a6] max-w-2xl mx-auto uppercase tracking-widest">
                {isCollapse 
                  ? 'The Global Threat Meter reached 100%. Civilization has fallen. All nations have lost.'
                  : 'The simulation has ended. Final scores have been tallied based on economic, social, and infrastructural achievements.'}
              </p>
            </div>
          </div>
        </div>

        {/* Global Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#0a0a0f] border border-[#232533] p-5 rounded-2xl flex flex-col items-center justify-center text-center">
            <AlertTriangle className={`w-8 h-8 mb-3 ${isCollapse ? 'text-rose-500' : 'text-amber-500'}`} />
            <span className="text-xs font-bold uppercase tracking-wider text-[#8b93a6] mb-1">Final Threat Level</span>
            <span className={`text-3xl font-mono font-black ${isCollapse ? 'text-rose-500' : 'text-amber-500'}`}>
              {gameState.threatMeter}%
            </span>
          </div>

          <div className="bg-[#0a0a0f] border border-[#232533] p-5 rounded-2xl flex flex-col items-center justify-center text-center">
            <ShieldCheck className="w-8 h-8 text-emerald-500 mb-3" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#8b93a6] mb-1">Remaining Global Fund</span>
            <span className="text-3xl font-mono font-black text-emerald-400">
              ${gameState.globalFund}B
            </span>
          </div>

          <div className="bg-[#0a0a0f] border border-[#232533] p-5 rounded-2xl flex flex-col items-center justify-center text-center">
            <Activity className="w-8 h-8 text-indigo-400 mb-3" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#8b93a6] mb-1">Total Resolutions</span>
            <span className="text-3xl font-mono font-black text-indigo-300">
              {gameState.resolutions.filter(r => r.status === 'PASSED').length} Passed
            </span>
          </div>
        </div>

        </div>

        {/* Global Awards Section */}
        {!isCollapse && (
          <div className="bg-[#0a0a0f] border border-[#232533] rounded-2xl overflow-hidden mb-8">
            <div className="p-5 border-b border-[#232533] flex items-center justify-between bg-[#12131c]">
              <h2 className="text-lg font-bold font-serif-heading text-slate-100 flex items-center gap-2">
                <Award className="w-5 h-5 text-[#c9a227]" />
                Sovereign Commendations
              </h2>
            </div>
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-[#12131c] border border-[#c9a227]/30 p-4 rounded-xl flex flex-col items-center text-center">
                <Trophy className="w-8 h-8 text-[#d4af37] mb-2" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#d4af37]">Best Nation</h3>
                <div className="text-lg font-black text-slate-100 font-serif-heading mt-1">{awards.bestNation.teamName}</div>
                <p className="text-[10px] text-[#8b93a6] mt-2">{awards.bestNation.reason}</p>
              </div>
              <div className="bg-[#12131c] border border-emerald-500/30 p-4 rounded-xl flex flex-col items-center text-center">
                <Activity className="w-8 h-8 text-emerald-400 mb-2" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">Economic Powerhouse</h3>
                <div className="text-lg font-black text-slate-100 font-serif-heading mt-1">{awards.economicPowerhouse.teamName}</div>
                <p className="text-[10px] text-[#8b93a6] mt-2">{awards.economicPowerhouse.reason}</p>
              </div>
              <div className="bg-[#12131c] border border-rose-500/30 p-4 rounded-xl flex flex-col items-center text-center">
                <Heart className="w-8 h-8 text-rose-400 mb-2" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400">People's Government</h3>
                <div className="text-lg font-black text-slate-100 font-serif-heading mt-1">{awards.peoplesGovernment.teamName}</div>
                <p className="text-[10px] text-[#8b93a6] mt-2">{awards.peoplesGovernment.reason}</p>
              </div>
              <div className="bg-[#12131c] border border-indigo-500/30 p-4 rounded-xl flex flex-col items-center text-center">
                <Handshake className="w-8 h-8 text-indigo-400 mb-2" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400">Best Diplomat</h3>
                <div className="text-lg font-black text-slate-100 font-serif-heading mt-1">{awards.bestDiplomat.teamName}</div>
                <p className="text-[10px] text-[#8b93a6] mt-2">{awards.bestDiplomat.reason}</p>
              </div>
              <div className="bg-[#12131c] border border-cyan-500/30 p-4 rounded-xl flex flex-col items-center text-center">
                <Shield className="w-8 h-8 text-cyan-400 mb-2" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400">Global Hero</h3>
                <div className="text-lg font-black text-slate-100 font-serif-heading mt-1">{awards.globalHero.teamName}</div>
                <p className="text-[10px] text-[#8b93a6] mt-2">{awards.globalHero.reason}</p>
              </div>
              <div className="bg-[#12131c] border border-purple-500/30 p-4 rounded-xl flex flex-col items-center text-center">
                <Star className="w-8 h-8 text-purple-400 mb-2" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-purple-400">Best Prime Minister</h3>
                <div className="text-lg font-black text-slate-100 font-serif-heading mt-1">{awards.bestPrimeMinister.teamName}</div>
                <p className="text-[10px] text-[#8b93a6] mt-2">{awards.bestPrimeMinister.reason}</p>
              </div>
            </div>
          </div>
        )}

        {/* Global Leaderboard */}
        <div className="bg-[#0a0a0f] border border-[#232533] rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-[#232533] flex items-center justify-between bg-[#12131c]">
            <h2 className="text-lg font-bold font-serif-heading text-slate-100 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#c9a227]" />
              Final Sovereign Rankings
            </h2>
          </div>
          
          <div className="p-5">
            <div className="space-y-3">
              {breakdowns.map((scoreInfo, index) => {
                const team = teams.find(t => t.id === scoreInfo.teamId);
                if (!team) return null;
                return (
                  <div 
                    key={team.id} 
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border ${
                      currentUser?.teamId === team.id 
                        ? 'bg-[#1a1c2b] border-[#c9a227] shadow-[0_0_15px_rgba(201,162,39,0.15)]' 
                        : 'bg-[#12131c] border-[#2e3144]'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                        index === 0 && !isCollapse ? 'bg-[#c9a227] text-black' :
                        index === 1 && !isCollapse ? 'bg-slate-300 text-black' :
                        index === 2 && !isCollapse ? 'bg-amber-700 text-white' :
                        'bg-[#232533] text-[#8b93a6]'
                      }`}>
                        #{index + 1}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
                          {team.name} ({team.code})
                          {currentUser?.teamId === team.id && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] bg-[#c9a227] text-black font-bold">YOU</span>
                          )}
                        </h3>
                        <div className="text-[11px] font-mono text-[#8b93a6] mt-1">
                          GDP: ${team.stats.gdp}B | INF: {team.stats.infrastructure} | HAP: {team.stats.happiness}
                        </div>
                        <div className="text-[10px] font-mono text-[#c9a227]/70 mt-0.5">
                          Eco: {scoreInfo.economicStabilityScore} | Crisis: {scoreInfo.crisisScore} | Dip: {scoreInfo.diplomacyScore} | Glb: {scoreInfo.globalCooperationScore}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-col sm:items-end">
                      <span className="text-[10px] uppercase font-bold text-[#555a6d] tracking-wider">Final Score</span>
                      <span className={`text-xl font-black font-mono ${isCollapse ? 'text-rose-500' : 'text-[#d4af37]'}`}>
                        {scoreInfo.totalScore}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
};
