import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { GENERAL_CRISES_POOL } from '../data/crises.js';
import { GamePhase, PHASE_NAMES, CountryStats, STAT_LABELS } from '../types.js';
import { 
  Settings, 
  Play, 
  Pause, 
  RotateCcw, 
  Clock, 
  FastForward, 
  AlertTriangle, 
  Sliders, 
  Check, 
  X, 
  Megaphone, 
  Eye, 
  EyeOff, 
  RefreshCw,
  ArrowLeftRight
} from 'lucide-react';

export const GmConsole: React.FC = () => {
  const {
    gameState,
    teams,
    trades,
    gmSetPhase,
    gmControlTimer,
    gmOverrideStats,
    gmAssignCrisis,
    gmAdjudicateTrade,
    gmSetThreat,
    gmToggleLeaderboard,
    gmBroadcastAnnouncement,
    gmResetGame,
    setGmModalOpen,
  } = useGameStore();

  const [activeTab, setActiveTab] = useState<'PHASE_CLOCK' | 'CRISIS' | 'STATS' | 'TRADES' | 'ALL_TEAMS'>('PHASE_CLOCK');

  // Stat override form
  const [selectedTeamId, setSelectedTeamId] = useState<string>(teams[0]?.id || '');
  const targetTeam = teams.find((t) => t.id === selectedTeamId);
  const [editStats, setEditStats] = useState<CountryStats | null>(null);

  // When selectedTeamId changes, load their current stats
  React.useEffect(() => {
    if (targetTeam) {
      setEditStats({ ...targetTeam.stats });
    }
  }, [selectedTeamId, targetTeam?.stats]);

  // Specific crisis assignment
  const [crisisTeamId, setCrisisTeamId] = useState<string>(teams[0]?.id || '');
  const [selectedCrisisId, setSelectedCrisisId] = useState<string>(GENERAL_CRISES_POOL[0]?.id || '');

  // Announcement text
  const [announcementText, setAnnouncementText] = useState('');
  const [threatInput, setThreatInput] = useState(gameState?.threatMeter || 75);

  const phases: GamePhase[] = ['SETUP', 'GENERAL_CRISIS', 'ZONAL_CRISIS', 'WORLD_THREAT', 'FINAL_SCORING'];

  const handleStatChange = (key: keyof CountryStats, val: number) => {
    if (!editStats) return;
    setEditStats({
      ...editStats,
      [key]: val,
    });
  };

  const saveStatOverride = async () => {
    if (!selectedTeamId || !editStats) return;
    await gmOverrideStats(selectedTeamId, editStats);
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementText.trim()) return;
    await gmBroadcastAnnouncement(announcementText.trim());
    setAnnouncementText('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-5xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-950 border border-indigo-500/40 text-indigo-400">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                Game Master Master Console
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                  Host Command
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Authoritative control of event phases, timers, crisis assignment, and trade adjudication.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setGmModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950/50 text-xs font-semibold overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('PHASE_CLOCK')}
            className={`py-3 px-4 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'PHASE_CLOCK'
                ? 'border-indigo-500 text-indigo-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Phase & Clock Controls
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('CRISIS')}
            className={`py-3 px-4 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'CRISIS'
                ? 'border-indigo-500 text-indigo-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Crisis Trigger Engine
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('STATS')}
            className={`py-3 px-4 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'STATS'
                ? 'border-indigo-500 text-indigo-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Live Stat Override
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('TRADES')}
            className={`py-3 px-4 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'TRADES'
                ? 'border-indigo-500 text-indigo-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Trade Adjudication ({trades.filter((t) => t.status === 'PENDING').length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ALL_TEAMS')}
            className={`py-3 px-4 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'ALL_TEAMS'
                ? 'border-indigo-500 text-indigo-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            All Teams Matrix ({teams.length})
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
          {/* 1. Phase & Clock */}
          {activeTab === 'PHASE_CLOCK' && (
            <div className="space-y-6">
              {/* Current Phase Selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Advance / Select Simulation Phase
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                  {phases.map((p) => {
                    const isCurrent = gameState?.phase === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => gmSetPhase(p)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          isCurrent
                            ? 'bg-indigo-950 border-indigo-400 text-white font-bold ring-2 ring-indigo-500'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <span className="text-[10px] text-slate-400 uppercase block font-mono">
                          {p.replace('_', ' ')}
                        </span>
                        <span className="text-xs font-bold leading-tight block mt-0.5">
                          {PHASE_NAMES[p]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Authoritative Clock Controls */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      Authoritative Event Timer
                    </span>
                  </div>
                  <span className="font-mono text-xl font-black text-amber-400">
                    {Math.floor((gameState?.timerSeconds || 0) / 60)}:
                    {((gameState?.timerSeconds || 0) % 60).toString().padStart(2, '0')}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
                  {gameState?.isTimerRunning ? (
                    <button
                      type="button"
                      onClick={() => gmControlTimer('PAUSE')}
                      className="py-2 px-3 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                    >
                      <Pause className="w-3.5 h-3.5" /> Pause Clock
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => gmControlTimer('START')}
                      className="py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5" /> Start / Resume Clock
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => gmControlTimer('RESET')}
                    className="py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset to Phase Default
                  </button>

                  <div className="flex items-center gap-1 ml-auto">
                    <span className="text-xs text-slate-500 mr-1">Quick Set:</span>
                    <button
                      type="button"
                      onClick={() => gmControlTimer('SET', 120)}
                      className="py-1 px-2 text-[11px] rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                    >
                      2 min (Test)
                    </button>
                    <button
                      type="button"
                      onClick={() => gmControlTimer('SET', 1200)}
                      className="py-1 px-2 text-[11px] rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                    >
                      20 min
                    </button>
                    <button
                      type="button"
                      onClick={() => gmControlTimer('SET', 3000)}
                      className="py-1 px-2 text-[11px] rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                    >
                      50 min
                    </button>
                  </div>
                </div>
              </div>

              {/* Threat Meter & Leaderboard Visibility */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                    Global Threat Meter Override
                  </span>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={threatInput}
                      onChange={(e) => setThreatInput(Number(e.target.value))}
                      className="flex-1 accent-rose-500 cursor-pointer"
                    />
                    <span className="font-mono text-sm font-bold text-rose-400 w-10">
                      {threatInput}%
                    </span>
                    <button
                      type="button"
                      onClick={() => gmSetThreat(threatInput)}
                      className="py-1 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white"
                    >
                      Push
                    </button>
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                      Live Leaderboard Visibility
                    </span>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {gameState?.showLeaderboard
                        ? 'Visible to all teams currently'
                        : 'Hidden (Revealed only at ceremony)'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => gmToggleLeaderboard()}
                    className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                      gameState?.showLeaderboard
                        ? 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {gameState?.showLeaderboard ? (
                      <>
                        <Eye className="w-3.5 h-3.5" /> Visible
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" /> Hidden
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Broadcast Announcement */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Broadcast Global Directive (Marquee Banner)
                </span>
                <form onSubmit={handleBroadcast} className="flex gap-2">
                  <input
                    type="text"
                    value={announcementText}
                    onChange={(e) => setAnnouncementText(e.target.value)}
                    placeholder="e.g. 5 minutes remaining to ratify trade accords before regional evaluation."
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 shrink-0"
                  >
                    <Megaphone className="w-3.5 h-3.5" /> Broadcast
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* 2. Crisis Trigger Engine */}
          {activeTab === 'CRISIS' && (
            <div className="space-y-6">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-white">
                    Automated General Crisis Dispatch (1 per Nation, No Repeats)
                  </h4>
                  <p className="text-xs text-slate-400">
                    Pulls 8-10 unique shocks from the 12-crisis pool and immediately imposes sector penalties.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => gmSetPhase('GENERAL_CRISIS')}
                  className="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-rose-950"
                >
                  <AlertTriangle className="w-4 h-4" /> Trigger General Shocks
                </button>
              </div>

              {/* Manual targeted crisis assignment */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Targeted Single-Nation Crisis Assignment
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                      Target Nation
                    </label>
                    <select
                      value={crisisTeamId}
                      onChange={(e) => setCrisisTeamId(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                    >
                      {teams.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} (Active: {t.activeCrisis ? t.activeCrisis.title : 'None'})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                      Crisis from Pool (12 Definitions)
                    </label>
                    <select
                      value={selectedCrisisId}
                      onChange={(e) => setSelectedCrisisId(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                    >
                      {GENERAL_CRISES_POOL.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title} ({c.relevantRole.split('_')[1] || c.relevantRole})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => gmAssignCrisis(crisisTeamId, selectedCrisisId)}
                  className="py-2 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs"
                >
                  Force Assign Crisis to Nation
                </button>
              </div>
            </div>
          )}

          {/* 3. Live Stat Override */}
          {activeTab === 'STATS' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Select Nation to Inspect & Override
                </label>
                <select
                  value={selectedTeamId}
                  onChange={(e) => setSelectedTeamId(e.target.value)}
                  className="w-full sm:w-80 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white font-semibold"
                >
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} (Treasury: ${t.stats.treasury}B, GDP: ${t.stats.gdp}B)
                    </option>
                  ))}
                </select>
              </div>

              {editStats && (
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {(Object.keys(editStats) as (keyof CountryStats)[]).map((key) => (
                      <div key={key} className="space-y-1">
                        <label className="block text-[10px] uppercase font-bold text-slate-400">
                          {STAT_LABELS[key]}
                        </label>
                        <input
                          type="number"
                          value={editStats[key]}
                          onChange={(e) => handleStatChange(key, Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end pt-2 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={saveStatOverride}
                      className="py-2 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-950"
                    >
                      Broadcast Stat Overrides to All Clients
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4. Trade Adjudication */}
          {activeTab === 'TRADES' && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Pending Bilateral Trades Awaiting Adjudication
              </h4>

              {trades.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">No trades recorded yet.</p>
              ) : (
                <div className="space-y-2">
                  {trades.map((t) => (
                    <div
                      key={t.id}
                      className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{t.fromTeamName}</span>
                          <span className="text-slate-500">→</span>
                          <span className="font-bold text-white">{t.toTeamName}</span>
                          <span className="text-[10px] px-2 py-0.2 rounded font-mono bg-slate-800 text-slate-300">
                            {t.status}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-1">
                          Offered: {JSON.stringify(t.offered)} | Requested: {JSON.stringify(t.requested)}
                        </div>
                      </div>

                      {t.status === 'PENDING' && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => gmAdjudicateTrade(t.id, 'APPROVE')}
                            className="py-1 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1"
                          >
                            <Check className="w-3 h-3" /> Force Ratify
                          </button>
                          <button
                            type="button"
                            onClick={() => gmAdjudicateTrade(t.id, 'VETO')}
                            className="py-1 px-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1"
                          >
                            <X className="w-3 h-3" /> Veto
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 5. All Teams Matrix */}
          {activeTab === 'ALL_TEAMS' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] text-slate-400 uppercase bg-slate-950">
                    <th className="py-2.5 px-2">Nation</th>
                    <th className="py-2.5 px-2">Code</th>
                    <th className="py-2.5 px-2">Zone</th>
                    <th className="py-2.5 px-2">Treasury</th>
                    <th className="py-2.5 px-2">GDP</th>
                    <th className="py-2.5 px-2">Food</th>
                    <th className="py-2.5 px-2">Energy</th>
                    <th className="py-2.5 px-2">Tech</th>
                    <th className="py-2.5 px-2">Infra</th>
                    <th className="py-2.5 px-2">Happy</th>
                    <th className="py-2.5 px-2">Crisis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {teams.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-800/30">
                      <td className="py-2 px-2 font-bold font-sans text-white">{t.name}</td>
                      <td className="py-2 px-2 text-cyan-400 font-bold">{t.code}</td>
                      <td className="py-2 px-2 text-slate-400">{t.zoneName.split(':')[0]}</td>
                      <td className="py-2 px-2 text-amber-400">${t.stats.treasury}B</td>
                      <td className="py-2 px-2 text-emerald-400">${t.stats.gdp}B</td>
                      <td className="py-2 px-2 text-lime-400">{t.stats.food}</td>
                      <td className="py-2 px-2 text-yellow-400">{t.stats.energy}</td>
                      <td className="py-2 px-2 text-cyan-400">{t.stats.technology}</td>
                      <td className="py-2 px-2 text-purple-400">{t.stats.infrastructure}</td>
                      <td className="py-2 px-2 text-rose-400">{t.stats.happiness}</td>
                      <td className="py-2 px-2">
                        {t.activeCrisis ? (
                          <span className={`text-[10px] px-1.5 py-0.2 rounded font-sans ${
                            t.activeCrisis.isResolved ? 'text-emerald-300 bg-emerald-950' : 'text-rose-300 bg-rose-950'
                          }`}>
                            {t.activeCrisis.isResolved ? 'Resolved' : 'Shocked'}
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-500">None</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer with Reset Simulation Button */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Are you sure you want to completely reset the event back to Phase 0?')) {
                gmResetGame();
              }
            }}
            className="py-2 px-3 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-800 text-rose-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Full Simulation Reset
          </button>

          <button
            type="button"
            onClick={() => setGmModalOpen(false)}
            className="py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs"
          >
            Close GM Console
          </button>
        </div>
      </div>
    </div>
  );
};
