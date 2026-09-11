import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore.js';
import { HexagonLogo } from '../HexagonLogo.js';
import { Play, Settings, Users, Clock, Database, Globe, KeyRound } from 'lucide-react';
import { ROLE_LABELS } from '../../types.js';

export const AdminLobbyView: React.FC = () => {
  const [teamCount, setTeamCount] = useState(8);
  const [phase1Duration, setPhase1Duration] = useState(180);
  const [phase2Duration, setPhase2Duration] = useState(90);
  const [phase3Duration, setPhase3Duration] = useState(90);
  const [isCreating, setIsCreating] = useState(false);
  const { adminToken, teams, gmSetPhase, gameState } = useGameStore();

  const handleCreateGame = async () => {
    setIsCreating(true);
    try {
      const res = await fetch('/api/games', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          teamCount,
          duration: (phase1Duration + phase2Duration + phase3Duration) * 60, // in seconds
          phase1: phase1Duration * 60,
          phase2: phase2Duration * 60,
          phase3: phase3Duration * 60,
          statesPerTeam: 3
        })
      });
      if (res.ok) {
        // Trigger a refresh or navigate
        window.location.reload();
      }
    } catch (err) {
      console.error('Failed to create game', err);
    }
    setIsCreating(false);
  };

  if (teams && teams.length > 0 && gameState?.phase === 'SETUP') {
    return (
      <div className="space-y-6 pb-12">
        <div className="bg-[#0e0f16] border border-[#c9a227]/40 rounded-3xl p-8 shadow-2xl relative max-w-5xl mx-auto mt-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold font-serif-heading text-slate-100 uppercase tracking-wider">
                Simulation Lobby
              </h1>
              <p className="text-[#8b93a6] text-sm">Distribute the following nation codes to players.</p>
            </div>
            <button
              onClick={() => gmSetPhase('GENERAL_CRISIS')}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-bold text-sm font-mono uppercase tracking-wider hover:opacity-95 shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center gap-2"
            >
              <Play className="w-5 h-5 fill-current" />
              Commence Simulation
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {teams.map(team => (
              <div key={team.id} className="bg-[#161722] border border-[#2e3146] rounded-xl p-4">
                <div className="flex justify-between items-center border-b border-[#2e3146] pb-2 mb-2">
                  <span className="font-bold text-slate-200">{team.name}</span>
                  <span className="px-2 py-0.5 rounded bg-[#1f1b0a] border border-[#c9a227]/40 text-[#d4af37] font-mono text-xs font-bold">
                    {team.code}
                  </span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="text-[#8b93a6] flex items-center gap-1 mb-1">
                    <KeyRound className="w-3 h-3" /> Default Password: <span className="text-emerald-400 font-mono">password123</span>
                  </div>
                  {['PRIME_MINISTER', 'FINANCE_MINISTER', 'MINISTER_INDUSTRY', 'MINISTER_TECH'].map((role: any, idx) => {
                    const prefixes = ['Prime', 'Finance', 'Industry', 'Tech'];
                    return (
                      <div key={role} className="flex justify-between">
                        <span className="text-[#555a6d]">{ROLE_LABELS[role]}</span>
                        <span className="text-slate-300 font-mono bg-[#0a0a0f] px-1.5 rounded border border-[#2e3146]">
                          {team.code}_{prefixes[idx]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="bg-[#0e0f16] border border-[#c9a227]/40 rounded-3xl p-8 shadow-2xl relative overflow-hidden max-w-4xl mx-auto mt-12">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#c9a227]/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="text-center space-y-4 mb-8">
          <HexagonLogo size="lg" showGlow />
          <h1 className="text-3xl font-bold font-serif-heading text-slate-100 uppercase tracking-wider">
            Tournament Creation
          </h1>
          <p className="text-[#8b93a6] max-w-lg mx-auto">
            Configure the parameters for a new Global Governance Crisis simulation. This will generate dynamic teams, states, and initial economies.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-[#161722] border border-[#2e3146] rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#c9a227]" />
              World Configuration
            </h3>
            
            <div>
              <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                Number of Sovereign Nations
              </label>
              <input
                type="number"
                min="2"
                max="50"
                value={teamCount}
                onChange={(e) => setTeamCount(Number(e.target.value))}
                className="w-full bg-[#0a0a0f] border border-[#2e3146] rounded-lg p-3 text-sm text-slate-100 focus:border-[#c9a227] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                Phase 1: Development (Minutes)
              </label>
              <input
                type="number"
                min="30"
                max="360"
                step="15"
                value={phase1Duration}
                onChange={(e) => setPhase1Duration(Number(e.target.value))}
                className="w-full bg-[#0a0a0f] border border-[#2e3146] rounded-lg p-3 text-sm text-slate-100 focus:border-[#c9a227] outline-none"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                  Phase 2 (Minutes)
                </label>
                <input
                  type="number"
                  min="30"
                  max="180"
                  step="15"
                  value={phase2Duration}
                  onChange={(e) => setPhase2Duration(Number(e.target.value))}
                  className="w-full bg-[#0a0a0f] border border-[#2e3146] rounded-lg p-3 text-sm text-slate-100 focus:border-[#c9a227] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                  Phase 3 (Minutes)
                </label>
                <input
                  type="number"
                  min="30"
                  max="180"
                  step="15"
                  value={phase3Duration}
                  onChange={(e) => setPhase3Duration(Number(e.target.value))}
                  className="w-full bg-[#0a0a0f] border border-[#2e3146] rounded-lg p-3 text-sm text-slate-100 focus:border-[#c9a227] outline-none"
                />
              </div>
            </div>
          </div>

          <div className="bg-[#161722] border border-[#2e3146] rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-400" />
              Resource Initialization
            </h3>
            
            <div className="text-xs text-[#8b93a6] space-y-2">
              <div className="flex justify-between border-b border-[#2e3146] pb-2">
                <span>Base Population per Nation:</span>
                <span className="text-slate-300">~150M - 1.5B</span>
              </div>
              <div className="flex justify-between border-b border-[#2e3146] pb-2">
                <span>States per Nation:</span>
                <span className="text-slate-300">3 States</span>
              </div>
              <div className="flex justify-between border-b border-[#2e3146] pb-2">
                <span>Player Roles per Nation:</span>
                <span className="text-slate-300">PM + 3 Ministers</span>
              </div>
              <div className="flex justify-between pt-1">
                <span>Starting Phase:</span>
                <span className="text-[#d4af37]">LOBBY (Paused)</span>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={handleCreateGame}
          disabled={isCreating}
          className="w-full py-4 rounded-xl bg-gradient-to-r from-[#c9a227] to-[#d4af37] text-[#0a0a0f] font-bold text-sm font-mono uppercase tracking-wider hover:opacity-95 shadow-[0_0_20px_rgba(201,162,39,0.3)] transition-all flex items-center justify-center gap-2"
        >
          <Settings className="w-5 h-5" />
          {isCreating ? 'Generating World...' : 'Generate New Simulation World'}
        </button>
      </div>
    </div>
  );
};
