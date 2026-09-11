import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore.js';
import { HexagonLogo } from '../HexagonLogo.js';
import { AdminCommandCenterWithBoundary as AdminCommandCenter } from '../admin/AdminCommandCenter.js';
import { AdminLobbyView } from '../admin/AdminLobbyView.js';
import { 
  GamePhase, 
  PHASE_NAMES, 
  CountryStats, 
  STAT_LABELS,
  ROLE_LABELS,
  Role
} from '../../types.js';
import { GENERAL_CRISES_POOL, ZONAL_CRISES_POOL, WORLD_THREAT_CRISIS } from '../../data/crises.js';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  AlertTriangle, 
  Radio, 
  ShieldAlert, 
  ArrowLeftRight, 
  Sliders, 
  CheckCircle2, 
  XCircle, 
  Plus, 
  RefreshCw,
  Users,
  Settings,
  Sparkles,
  FileCheck,
  Building2,
  Trash2,
  Monitor
} from 'lucide-react';

export const GmConsoleView: React.FC = () => {
  const [viewMode, setViewMode] = useState<'COMMAND_CENTER' | 'COMPACT'>('COMPACT');

  const {
    gameState,
    teams,
    trades,
    ministerRequests,
    approveMinister,
    gmSetPhase,
    gmControlTimer,
    gmSetThreat,
    gmBroadcastAnnouncement,
    gmAssignCrisis,
    gmAdjudicateTrade,
    gmOverrideStats,
    gmResetGame,
    gmRegenerateCode,
    gmCreateTeam,
    setGmModalOpen,
  } = useGameStore();

  const [activeTab, setActiveTab] = useState<'CONTROL' | 'MINISTERS' | 'NATIONS' | 'CRISES' | 'TRADES' | 'STATS'>('CONTROL');

  // Announcement state
  const [announcementText, setAnnouncementText] = useState('');

  // Crisis assignment state
  const [targetTeamId, setTargetTeamId] = useState('');
  const [selectedCrisisId, setSelectedCrisisId] = useState('');

  // Create nation state
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamZone, setNewTeamZone] = useState('Zone Alpha: Northern Coalition');
  const [newTeamLoginId, setNewTeamLoginId] = useState('');
  const [newTeamPassword, setNewTeamPassword] = useState('');

  // Stat override state
  const [overrideTeamId, setOverrideTeamId] = useState('');
  const [overrideStatKey, setOverrideStatKey] = useState<keyof CountryStats>('treasury');
  const [overrideStatVal, setOverrideStatVal] = useState(100);

  // Custom seconds state
  const [customTimerMins, setCustomTimerMins] = useState(20);

  const allCrises = [...GENERAL_CRISES_POOL, ...ZONAL_CRISES_POOL, WORLD_THREAT_CRISIS];

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementText.trim()) return;
    await gmBroadcastAnnouncement(announcementText.trim());
    setAnnouncementText('');
  };

  const handleAssignCrisis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetTeamId || !selectedCrisisId) return;
    await gmAssignCrisis(targetTeamId, selectedCrisisId);
  };

  const handleCreateNation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim() || !newTeamLoginId.trim() || !newTeamPassword.trim()) return;
    await gmCreateTeam(newTeamName.trim(), newTeamZone, newTeamLoginId.trim(), newTeamPassword.trim());
    setNewTeamName('');
    setNewTeamLoginId('');
    setNewTeamPassword('');
  };

  const handleOverrideStats = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideTeamId) return;
    await gmOverrideStats(overrideTeamId, { [overrideStatKey]: overrideStatVal });
  };

  const phases: GamePhase[] = ['SETUP', 'GENERAL_CRISIS', 'ZONAL_CRISIS', 'WORLD_THREAT', 'FINAL_SCORING'];

  // Conditionally render Lobby View if game is in SETUP phase or teams don't exist
  if (!gameState || gameState.phase === 'SETUP' || teams.length === 0) {
    return <AdminLobbyView />;
  }

  if (viewMode === 'COMMAND_CENTER') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <span className="text-[11px] font-mono text-[#8b93a6]">
            ChainQuest Supreme Tournament Command Room (Mission Control)
          </span>
          <button
            onClick={() => setViewMode('COMPACT')}
            className="px-2.5 py-1 rounded bg-[#161722] hover:bg-[#202230] border border-[#2b2e42] text-[11px] font-mono text-[#8b93a6] hover:text-slate-200"
          >
            Switch to Compact GM Mode
          </button>
        </div>
        <AdminCommandCenter />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-2">
        <span className="text-[11px] font-mono text-[#8b93a6]">
          Compact Tactical Mode
        </span>
        <button
          onClick={() => setViewMode('COMMAND_CENTER')}
          className="px-2.5 py-1 rounded bg-[#1f1b0a] hover:bg-[#2a240e] border border-[#c9a227] text-[11px] font-mono font-bold text-[#d4af37]"
        >
          Open ChainQuest Command Center
        </button>
      </div>

      {/* Top Banner */}
      <div className="bg-[#12131c] border border-[#c9a227]/40 rounded-2xl p-5 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <HexagonLogo size="md" showGlow />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-100 font-serif-heading tracking-wide">
                Game Master Simulation Command
              </h2>
              <span className="px-2 py-0.5 rounded bg-[#1f1b0a] border border-[#c9a227]/40 text-[#d4af37] text-[11px] font-mono font-bold">
                ROOT ADJUDICATOR
              </span>
            </div>
            <p className="text-xs text-[#8b93a6]">
              Real-time authoritative simulation oversight, clock management, and crisis dispatch.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (confirm('CAUTION: Reset entire simulation back to Phase 0? All stats, trades, and ministerial assignments will be wiped.')) {
              gmResetGame();
            }
          }}
          className="px-4 py-2 rounded-xl bg-[#1f1315] border border-rose-800/80 text-rose-300 text-xs font-bold uppercase tracking-wider hover:bg-rose-950 transition-all cursor-pointer flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Simulation</span>
        </button>
      </div>

      {/* GM Navigation Tabs */}
      <div className="bg-[#12131c] border border-[#232533] rounded-xl p-1.5 flex items-center gap-1.5 overflow-x-auto">
        {[
          { id: 'CONTROL', label: 'Phase & Timer Engine', icon: Sliders },
          { id: 'MINISTERS', label: 'Ministerial Ratifications', icon: FileCheck, badge: ministerRequests.filter(r => r.status === 'PENDING').length },
          { id: 'NATIONS', label: 'Nations & Team Codes', icon: Building2 },
          { id: 'CRISES', label: 'Crisis Injector', icon: AlertTriangle },
          { id: 'TRADES', label: 'Trade Adjudications', icon: ArrowLeftRight, badge: trades.filter(t => t.status === 'PENDING').length },
          { id: 'STATS', label: 'Stat Overrides', icon: Settings },
        ].map(({ id, label, icon: Icon, badge }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id as any)}
            className={`flex-1 min-w-[150px] py-2.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === id
                ? 'bg-[#1b1e2c] text-[#d4af37] border border-[#c9a227]/40 shadow-sm'
                : 'text-[#8b93a6] hover:text-slate-200 hover:bg-[#151622]'
            }`}
          >
            <Icon className={`w-3.5 h-3.5 ${activeTab === id ? 'text-[#c9a227]' : 'text-[#555a6d]'}`} />
            <span className="font-serif-heading tracking-wider truncate">{label}</span>
            {badge !== undefined && badge > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-[#c9a227] text-[#0a0a0f] text-[10px] font-mono font-bold">
                {badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* TAB 1: PHASE & TIMER ENGINE */}
      {activeTab === 'CONTROL' && (
        <div className="space-y-6">
          {/* Phase Selector */}
          <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-[#d4af37] font-serif-heading">
              1. Advance Summit Simulation Phase
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {phases.map((p) => {
                const isCurrent = gameState?.phase === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => gmSetPhase(p)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      isCurrent
                        ? 'bg-[#1b1e2e] border-[#c9a227] shadow-[0_0_15px_rgba(201,162,39,0.2)]'
                        : 'bg-[#0a0a0f] border-[#232533] hover:border-[#383c50]'
                    }`}
                  >
                    <div>
                      <span className={`text-xs font-bold font-serif-heading block ${isCurrent ? 'text-[#d4af37]' : 'text-slate-200'}`}>
                        {PHASE_NAMES[p]}
                      </span>
                    </div>

                    <span className={`text-[10px] font-mono mt-3 font-semibold ${isCurrent ? 'text-emerald-400' : 'text-[#555a6d]'}`}>
                      {isCurrent ? 'ACTIVE PHASE' : 'Activate'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Master Clock Engine */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-widest text-[#d4af37] font-serif-heading">
                2. Master Countdown Timer
              </h3>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => gmControlTimer(gameState?.isTimerRunning ? 'PAUSE' : 'START')}
                  className={`flex-1 py-3 rounded-xl border text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    gameState?.isTimerRunning
                      ? 'bg-amber-950/40 border-amber-500/50 text-amber-300 hover:bg-amber-900/50'
                      : 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300 hover:bg-emerald-900/50'
                  }`}
                >
                  {gameState?.isTimerRunning ? (
                    <>
                      <Pause className="w-4 h-4" />
                      <span>Pause Clock</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>Start Clock</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => gmControlTimer('RESET')}
                  className="py-3 px-4 rounded-xl border border-[#2e3144] bg-[#0a0a0f] text-[#8b93a6] hover:text-slate-200 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-[#1e202f]">
                <input
                  type="number"
                  value={customTimerMins}
                  onChange={(e) => setCustomTimerMins(Number(e.target.value))}
                  min={1}
                  max={120}
                  className="w-20 bg-[#0a0a0f] border border-[#2e3144] rounded-lg px-3 py-1.5 text-xs text-slate-100 font-mono"
                />
                <span className="text-xs text-[#8b93a6]">Minutes</span>
                <button
                  type="button"
                  onClick={() => gmControlTimer('SET', customTimerMins * 60)}
                  className="py-1.5 px-3 rounded-lg border border-[#c9a227]/40 bg-[#161826] text-[#d4af37] text-xs font-semibold uppercase tracking-wider hover:bg-[#1e2233] cursor-pointer ml-auto"
                >
                  Set Custom Time
                </button>
              </div>
            </div>

            {/* Planetary Threat Meter Slider */}
            <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-widest text-[#d4af37] font-serif-heading">
                  3. Planetary Threat Index
                </h3>
                <span className="text-lg font-bold font-mono text-rose-400">
                  {gameState?.threatMeter || 75}%
                </span>
              </div>

              <input
                type="range"
                min={0}
                max={100}
                value={gameState?.threatMeter || 75}
                onChange={(e) => gmSetThreat(Number(e.target.value))}
                className="w-full accent-[#c9a227] cursor-pointer"
              />

              <div className="flex justify-between text-[10px] text-[#555a6d] font-mono">
                <span>0% Harmonious</span>
                <span>50% Elevated Shock</span>
                <span>100% Planetary Collapse</span>
              </div>
            </div>
          </div>

          {/* Global Broadcast Directive */}
          <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-widest text-[#d4af37] font-serif-heading">
              4. Global Directives & Urgent Announcements
            </h3>
            <form onSubmit={handleBroadcast} className="flex gap-2">
              <input
                type="text"
                value={announcementText}
                onChange={(e) => setAnnouncementText(e.target.value)}
                placeholder="Broadcast authoritative mandate across all national terminals..."
                className="flex-1 bg-[#0a0a0f] border border-[#2e3144] rounded-xl px-4 py-2.5 text-xs text-slate-100 placeholder-[#555a6d] focus:outline-none focus:border-[#c9a227]"
              />
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[#181a28] border border-[#c9a227] text-[#d4af37] text-xs font-bold uppercase tracking-wider hover:bg-[#222538] transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Radio className="w-3.5 h-3.5" />
                <span>Broadcast</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: MINISTERIAL RATIFICATIONS OVERSEER */}
      {activeTab === 'MINISTERS' && (
        <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-100 font-serif-heading tracking-wide">
                Master Ministerial Appointment Registry
              </h3>
              <p className="text-xs text-[#8b93a6]">
                Review all pending and ratified minister access requests across all summit delegations. The Game Master possesses override approval prerogative.
              </p>
            </div>
            <span className="text-xs font-mono text-[#c9a227]">
              {ministerRequests.length} Total Requests
            </span>
          </div>

          {ministerRequests.length === 0 ? (
            <div className="text-center py-12 text-xs text-[#555a6d]">
              No ministerial requests submitted yet.
            </div>
          ) : (
            <div className="space-y-3">
              {ministerRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 rounded-xl bg-[#0a0a0f] border border-[#232533] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-100 font-serif-heading">{req.playerName}</span>
                      <span className="text-[11px] text-[#d4af37] font-semibold">({ROLE_LABELS[req.role]})</span>
                      <span className={`px-2 py-0.2 rounded text-[10px] font-mono font-bold ${
                        req.status === 'APPROVED' ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800' :
                        req.status === 'REJECTED' ? 'bg-rose-950/60 text-rose-400 border border-rose-800' :
                        'bg-amber-950/60 text-amber-400 border border-amber-800'
                      }`}>
                        {req.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#8b93a6]">
                      Delegation: <span className="text-slate-300 font-medium">{req.teamName}</span> ({req.teamCode}) • Submitted: {new Date(req.requestedAt).toLocaleTimeString()}
                    </p>
                  </div>

                  {req.status === 'PENDING' && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => approveMinister(req.id, 'APPROVE')}
                        className="py-1.5 px-3 rounded-lg bg-[#181a28] border border-[#c9a227] text-[#d4af37] text-xs font-bold uppercase tracking-wider hover:bg-[#222538] transition-all cursor-pointer"
                      >
                        GM Override Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => approveMinister(req.id, 'REJECT')}
                        className="py-1.5 px-3 rounded-lg bg-[#141216] border border-rose-800 text-rose-400 text-xs font-semibold uppercase tracking-wider hover:bg-rose-950 transition-all cursor-pointer"
                      >
                        GM Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: NATIONS & CODES */}
      {activeTab === 'NATIONS' && (
        <div className="space-y-6">

          {/* Nations Roster */}
          <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-widest text-[#d4af37] font-serif-heading">
                Participating Sovereign Delegations ({teams.length})
              </h3>
              <button
                type="button"
                onClick={() => gmRegenerateCode()}
                className="py-1 px-3 rounded-lg border border-[#2e3144] bg-[#0a0a0f] text-[#8b93a6] hover:text-[#d4af37] text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Regenerate All Codes</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {teams.map((t) => {
                const occupied = Object.values(t.players).filter(Boolean).length;
                return (
                  <div key={t.id} className="bg-[#0a0a0f] border border-[#232533] rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-100 font-serif-heading truncate">{t.name}</span>
                      <span className="px-2 py-0.5 rounded bg-[#161826] border border-[#c9a227]/40 text-[#d4af37] font-mono text-xs font-bold">
                        {t.code}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs text-[#8b93a6]">
                      <div className="flex justify-between">
                        <span>Coalition:</span>
                        <span className="text-slate-300 font-mono text-[11px] truncate max-w-[130px]">{t.zoneName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Cabinet:</span>
                        <span className="font-mono text-[#c9a227]">{occupied}/4 Ministers</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Treasury / GDP:</span>
                        <span className="font-mono text-slate-300">${t.stats.treasury}B / ${t.stats.gdp}B</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#1e202f] flex justify-end">
                      <button
                        type="button"
                        onClick={() => gmRegenerateCode(t.id)}
                        className="text-[11px] text-[#8b93a6] hover:text-[#d4af37] flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>New Code</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CRISIS INJECTOR */}
      {activeTab === 'CRISES' && (
        <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-100 font-serif-heading tracking-wide">
              Adjudicate & Assign Crisis Shocks
            </h3>
            <p className="text-xs text-[#8b93a6]">
              Target any sovereign state with general, zonal, or planetary crisis shocks to test diplomatic resilience.
            </p>
          </div>

          <form onSubmit={handleAssignCrisis} className="bg-[#0a0a0f] border border-[#232533] rounded-xl p-5 space-y-4 max-w-lg">
            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#8b93a6] block mb-1">Target Nation</label>
              <select
                value={targetTeamId}
                onChange={(e) => setTargetTeamId(e.target.value)}
                className="w-full bg-[#12131c] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
                required
              >
                <option value="">Select Target Delegation...</option>
                {teams.map(t => (
                  <option key={t.id} value={t.id}>{t.name} ({t.code})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#8b93a6] block mb-1">Crisis Scenario</label>
              <select
                value={selectedCrisisId}
                onChange={(e) => setSelectedCrisisId(e.target.value)}
                className="w-full bg-[#12131c] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
                required
              >
                <option value="">Select Crisis Scenario...</option>
                {allCrises.map(c => (
                  <option key={c.id} value={c.id}>[{c.category}] {c.title}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="py-2.5 px-6 rounded-lg bg-rose-950/60 border border-rose-600 text-rose-300 text-xs font-bold uppercase tracking-wider hover:bg-rose-900/60 transition-all cursor-pointer"
            >
              Dispatch Crisis Event
            </button>
          </form>
        </div>
      )}

      {/* TAB 5: TRADE ADJUDICATIONS */}
      {activeTab === 'TRADES' && (
        <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-100 font-serif-heading tracking-wide">
              Trade Treaty Oversight & Adjudication
            </h3>
            <p className="text-xs text-[#8b93a6]">
              Game Master power to authorize or veto international trade proposals in accordance with multilateral fair-competition laws.
            </p>
          </div>

          {trades.length === 0 ? (
            <div className="text-center py-12 text-xs text-[#555a6d]">
              No bilateral trade treaties submitted yet.
            </div>
          ) : (
            <div className="space-y-3">
              {trades.map((tr) => (
                <div key={tr.id} className="p-4 rounded-xl bg-[#0a0a0f] border border-[#232533] flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-100">{tr.fromTeamName} → {tr.toTeamName}</span>
                      <span className={`px-2 py-0.2 rounded text-[10px] font-mono font-bold ${
                        tr.status === 'ACCEPTED' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                        tr.status === 'VETOED' ? 'bg-rose-950 text-rose-400 border border-rose-800' :
                        'bg-amber-950 text-amber-400 border border-amber-800'
                      }`}>
                        {tr.status}
                      </span>
                    </div>
                    <p className="text-[#8b93a6] font-mono">
                      Offered: {JSON.stringify(tr.offered)} | Requested: {JSON.stringify(tr.requested)}
                    </p>
                  </div>

                  {tr.status === 'PENDING' && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => gmAdjudicateTrade(tr.id, 'APPROVE')}
                        className="py-1.5 px-3 rounded-lg bg-[#181a28] border border-[#c9a227] text-[#d4af37] text-xs font-bold uppercase tracking-wider hover:bg-[#222538] transition-all cursor-pointer"
                      >
                        Force Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => gmAdjudicateTrade(tr.id, 'VETO')}
                        className="py-1.5 px-3 rounded-lg bg-[#141216] border border-rose-800 text-rose-400 text-xs font-semibold uppercase tracking-wider hover:bg-rose-950 transition-all cursor-pointer"
                      >
                        Veto Treaty
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: STAT OVERRIDES */}
      {activeTab === 'STATS' && (
        <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-100 font-serif-heading tracking-wide">
              Direct National Metric Overrides
            </h3>
            <p className="text-xs text-[#8b93a6]">
              Instantly adjust any sovereign nation's reserve metrics for simulation balancing or experimental scenarios.
            </p>
          </div>

          <form onSubmit={handleOverrideStats} className="bg-[#0a0a0f] border border-[#232533] rounded-xl p-5 space-y-4 max-w-lg">
            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#8b93a6] block mb-1">Target Nation</label>
              <select
                value={overrideTeamId}
                onChange={(e) => setOverrideTeamId(e.target.value)}
                className="w-full bg-[#12131c] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
                required
              >
                <option value="">Select Delegation...</option>
                {teams.map(t => (
                  <option key={t.id} value={t.id}>{t.name} ({t.code})</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#8b93a6] block mb-1">Stat Metric</label>
                <select
                  value={overrideStatKey}
                  onChange={(e) => setOverrideStatKey(e.target.value as any)}
                  className="w-full bg-[#12131c] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
                >
                  <option value="treasury">Treasury ($B)</option>
                  <option value="gdp">GDP ($B)</option>
                  <option value="food">Food Security (0-100)</option>
                  <option value="energy">Energy Grid (0-100)</option>
                  <option value="technology">Technology (0-100)</option>
                  <option value="infrastructure">Infrastructure (0-100)</option>
                  <option value="happiness">Happiness (0-100)</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#8b93a6] block mb-1">New Value</label>
                <input
                  type="number"
                  value={overrideStatVal}
                  onChange={(e) => setOverrideStatVal(Number(e.target.value))}
                  className="w-full bg-[#12131c] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-[#c9a227]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="py-2.5 px-6 rounded-lg bg-[#181a28] border border-[#c9a227] text-[#d4af37] text-xs font-bold uppercase tracking-wider hover:bg-[#222538] transition-all cursor-pointer"
            >
              Apply Metric Override
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
