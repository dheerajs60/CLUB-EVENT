import React, { useState, useEffect, Component, ErrorInfo, ReactNode } from 'react';
import { useGameStore } from '../../store/gameStore.js';
import { HexagonLogo } from '../HexagonLogo.js';
import { 
  GamePhase, 
  PHASE_NAMES, 
  CountryStats, 
  STAT_LABELS 
} from '../../types.js';
import { CommandOverviewTab } from './CommandOverviewTab.js';
import { CountryGridTab } from './CountryGridTab.js';
import { PlayerRosterTab } from './PlayerRosterTab.js';
import { CrisisOperationsTab } from './CrisisOperationsTab.js';
import { EconomicEngineTab } from './EconomicEngineTab.js';
import { LiveEventAuditTab } from './LiveEventAuditTab.js';
import { SystemDiagnosticsTab } from './SystemDiagnosticsTab.js';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Square, 
  Flame, 
  Clock, 
  Users, 
  Globe, 
  ShieldAlert, 
  Radio, 
  Activity, 
  Cpu, 
  FileText, 
  DollarSign, 
  Layers, 
  Lock, 
  KeyRound, 
  LogOut, 
  Sparkles, 
  AlertTriangle,
  Sliders,
  CheckCircle2,
  XCircle,
  Zap
} from 'lucide-react';

export type AdminTab = 
  | 'OVERVIEW'
  | 'COUNTRIES'
  | 'PLAYERS'
  | 'OPERATIONS'
  | 'ENGINE'
  | 'AUDIT'
  | 'HEALTH'
  | 'AUCTIONS';

import { AuctionControlTab } from './AuctionControlTab.js';

export const AdminCommandCenter: React.FC = () => {
  const {
    adminToken,
    gameState,
    teams,
    trades,
    loginGm,
    logout,
    gmSetPhase,
    gmControlTimer,
    gmSetThreat,
    gmAssignCrisis,
    gmOverrideStats,
    gmResetGame,
    gmUpdatePassword,
  } = useGameStore();

  const [isAdminLoading, setIsAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState('');
  
  const [activeTab, setActiveTab] = useState<AdminTab>('OVERVIEW');

  // Auth form state
  const [passwordInput, setPasswordInput] = useState('MASTER_GM_2026');
  const [nameInput, setNameInput] = useState('Tournament Director');
  const [authError, setAuthError] = useState('');

  // Stat Override Modal State
  const [overrideModalTeamId, setOverrideModalTeamId] = useState<string | null>(null);
  const [overrideStatKey, setOverrideStatKey] = useState<keyof CountryStats>('treasury');
  const [overrideStatVal, setOverrideStatVal] = useState<number>(100);

  // Crisis Trigger Modal State
  const [crisisModalTeamId, setCrisisModalTeamId] = useState<string | null>(null);
  const [crisisModalId, setCrisisModalId] = useState('cr_agr_drought');

  // Reset Confirmation State
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Admin Password Edit State
  const [showAdminPasswordModal, setShowAdminPasswordModal] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');

  // Auto-refresh state periodically - REPLACED BY WEBSOCKET
  useEffect(() => {
    // Websocket handles updates now
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsAdminLoading(true);
    const res = await loginGm(nameInput, passwordInput);
    if (!res.success) {
      setAuthError(res.error || 'Authentication Failed');
    }
    setIsAdminLoading(false);
  };

  const handleUpdateAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminPasswordInput.trim()) return;
    const ok = await gmUpdatePassword(currentUser?.name || 'chainquest60', adminPasswordInput.trim(), true);
    if (ok) {
      setShowAdminPasswordModal(false);
      setAdminPasswordInput('');
    }
  };

  const handleOpenOverride = (teamId?: string) => {
    const target = teamId || teams[0]?.id || '';
    setOverrideModalTeamId(target);
    const country = teams.find(c => c.id === target);
    if (country) {
      setOverrideStatVal(country.stats[overrideStatKey]);
    }
  };

  const handleCommitOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideModalTeamId) return;
    await gmOverrideStats(overrideModalTeamId, { [overrideStatKey]: Number(overrideStatVal) });
    setOverrideModalTeamId(null);
  };

  const handleOpenCrisis = (teamId?: string) => {
    setCrisisModalTeamId(teamId || teams[0]?.id || '');
  };

  const handleCommitCrisis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!crisisModalTeamId || !crisisModalId) return;
    await gmAssignCrisis(crisisModalTeamId, crisisModalId);
    setCrisisModalTeamId(null);
  };

  const match = gameState || {
    phase: 'SETUP' as GamePhase,
    timerSeconds: 300,
    isTimerRunning: false,
    threatMeter: 75,
  };

  let totalOccupiedSlots = 0;
  let readyCountries = 0;
  teams.forEach(t => {
    let oc = 0;
    Object.values(t.players || {}).forEach(p => { if (p) oc++; });
    totalOccupiedSlots += oc;
    if (t.isReady) readyCountries++;
  });
  
  const occupiedSlots = totalOccupiedSlots;
  const totalSlots = teams.length * 4;

  const formatMinutesSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // --- 1. ADMIN SECURITY KEY GATE IF NOT AUTHENTICATED ---
  const currentUser = useGameStore(state => state.currentUser);
  if (!adminToken && !currentUser?.isGm) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center px-4">
        <div className="bg-[#0f1017] border border-[#c9a227]/40 rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#c9a227]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="text-center space-y-2">
            <div className="flex justify-center mb-3">
              <HexagonLogo size="lg" showGlow />
            </div>
            <h2 className="text-2xl font-bold font-serif-heading text-slate-100 uppercase tracking-wider">
              ChainQuest Admin
            </h2>
            <div className="text-xs font-mono text-[#d4af37] bg-[#1a180f] py-1 px-3 rounded-full inline-block border border-[#c9a227]/30">
              SUPREME ADJUDICATOR GATEWAY
            </div>
            <p className="text-xs text-[#8b93a6] leading-relaxed pt-2">
              Provide tournament controller credentials to access the multiplayer live simulation command room.
            </p>
          </div>

          {(authError || adminError) && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs font-mono flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{authError || adminError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                Adjudicator Name / Call-Sign
              </label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                required
                className="w-full bg-[#161722] border border-[#2e3146] rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                Master Security Key
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter security key..."
                  required
                  className="w-full bg-[#161722] border border-[#2e3146] rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227] pr-10"
                />
                <KeyRound className="w-4 h-4 text-[#8b93a6] absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <button
              type="submit"
              disabled={isAdminLoading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#c9a227] to-[#d4af37] text-[#0a0a0f] font-bold text-xs font-mono uppercase tracking-wider hover:opacity-95 shadow-[0_0_20px_rgba(201,162,39,0.3)] transition-all flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              {isAdminLoading ? 'Authenticating...' : 'Access Mission Control'}
            </button>
          </form>

          <div className="text-center">
            <span className="text-[10px] font-mono text-[#555a6d]">
              Default Key: MASTER_GM_2026 • Port 3000 Authoritative Ingress
            </span>
          </div>
        </div>
      </div>
    );
  }

  // --- 2. AUTHENTICATED ADMIN COMMAND CENTER ---
  return (
    <div className="space-y-6 pb-12">
      {/* HIGH-LEVEL MISSION CONTROL HEADER BAR */}
      <div className="bg-[#0e0f16] border border-[#c9a227]/40 rounded-3xl p-5 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          {/* Brand & Call-Sign */}
          <div className="flex items-center gap-4">
            <HexagonLogo size="md" showGlow />
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl font-bold font-serif-heading text-slate-100 uppercase tracking-wider">
                  ChainQuest Command Center
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-[#1b190f] border border-[#c9a227]/50 text-[#d4af37] text-[10px] font-mono font-bold">
                  TOURNAMENT CONTROLLER
                </span>
              </div>
              <span className="text-slate-100 font-bold ml-1">Command Room (Mission Control)</span>
            </div>
            <div className="text-[11px] font-mono mt-1">
              <span className="text-[#8b93a6]">ChainQuest World Summit 2026 &middot; </span>
              <span className="font-mono text-[#d4af37]">Tournament Director</span>
              <span className="text-[#8b93a6]"> &middot; Port 3000 Ingress</span>
            </div>
          </div>

          {/* Quick Match Execution Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {!match.isTimerRunning ? (
              <button
                onClick={() => gmControlTimer('START')}
                className="px-4 py-2 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/60 text-emerald-300 text-xs font-mono font-bold flex items-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.2)]"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Start Match
              </button>
            ) : (
              <button
                onClick={() => gmControlTimer('PAUSE')}
                className="px-4 py-2 rounded-xl bg-amber-950/80 hover:bg-amber-900 border border-amber-500/60 text-amber-300 text-xs font-mono font-bold flex items-center gap-1.5 shadow-[0_0_15px_rgba(245,158,11,0.2)]"
              >
                <Pause className="w-3.5 h-3.5" />
                Pause Match
              </button>
            )}

            <button
              onClick={() => gmSetPhase('FINAL_SCORING')}
              className="px-4 py-2 rounded-xl bg-[#161722] hover:bg-[#202230] border border-[#2b2e42] text-slate-200 text-xs font-mono font-bold flex items-center gap-1.5 transition-colors"
            >
              <Square className="w-3.5 h-3.5" />
              Conclude
            </button>

            <button
              onClick={() => setShowResetConfirm(true)}
              className="px-3 py-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/40 text-rose-300 text-xs font-mono flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>

            <button
              onClick={() => setShowAdminPasswordModal(true)}
              title="Change Admin Password"
              className="p-2 rounded-xl bg-[#161722] hover:bg-[#202230] border border-[#2b2e42] text-[#8b93a6] hover:text-[#c9a227]"
            >
              <KeyRound className="w-4 h-4" />
            </button>

            <button
              onClick={() => logout()}
              title="Sign Out of Admin Console"
              className="p-2 rounded-xl bg-[#161722] hover:bg-[#202230] border border-[#2b2e42] text-[#8b93a6] hover:text-slate-200"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Operational Quick Metrics Ribbon */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mt-4 pt-4 border-t border-[#1b1d2c] text-xs font-mono">
          <div>
            <div className="text-[10px] text-[#8b93a6] uppercase">Tournament Phase</div>
            <div className="text-slate-100 font-bold truncate">
              {match.phase}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-[#8b93a6] uppercase">Phase Clock</div>
            <div className="text-[#d4af37] font-bold">
              {formatMinutesSeconds(match.timerSeconds)}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-[#8b93a6] uppercase">Delegation Seats</div>
            <div className="text-slate-100 font-bold">
              {occupiedSlots} / {totalSlots}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-[#8b93a6] uppercase">Nations Ready</div>
            <div className="text-emerald-400 font-bold">
              {readyCountries} / {teams.length} Nations
            </div>
          </div>
          <div>
            <div className="text-[10px] text-[#8b93a6] uppercase">Planetary Threat</div>
            <div className={`font-bold ${match.threatMeter >= 80 ? 'text-rose-400' : 'text-amber-400'}`}>
              {match.threatMeter}% Gauge
            </div>
          </div>
          <div>
            <div className="text-[10px] text-[#8b93a6] uppercase">Active Crises / Ops</div>
            <div className="text-slate-100 font-bold">
              0 Crises / 0 Ops
            </div>
          </div>
          <div>
            <div className="text-[10px] text-[#8b93a6] uppercase">World Bank Reserve</div>
            <div className="text-[#c9a227] font-bold">
              ${match.adminBank ?? 100000}B
            </div>
          </div>
        </div>
      </div>

      {/* NAVIGATION MODULE TABS */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#222436] pb-3">
        {[
          { id: 'OVERVIEW', label: 'Command Overview', icon: Activity },
          { id: 'COUNTRIES', label: 'Sovereign Nations', icon: Globe },
          { id: 'PLAYERS', label: 'Ministerial Matrix', icon: Users },
          { id: 'OPERATIONS', label: 'Crises & Operations', icon: ShieldAlert },
          { id: 'ENGINE', label: 'Economic Engine', icon: DollarSign },
          { id: 'AUCTIONS', label: 'World Bank Auctions', icon: DollarSign },
          { id: 'AUDIT', label: 'Live Event & Audit Feed', icon: FileText },
          { id: 'HEALTH', label: 'Engine Diagnostics', icon: Cpu },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as AdminTab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-2 transition-all ${
                isActive
                  ? 'bg-[#1b190f] text-[#d4af37] border border-[#c9a227] shadow-[0_0_15px_rgba(201,162,39,0.15)]'
                  : 'bg-[#11121c] text-[#8b93a6] hover:text-slate-200 border border-[#222436]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ACTIVE TAB VIEW CONTENT */}
      <div>
        {activeTab === 'OVERVIEW' && (
          <CommandOverviewTab
            onSelectTab={setActiveTab}
            onOpenOverrideModal={handleOpenOverride}
            onOpenCrisisModal={handleOpenCrisis}
          />
        )}
        {activeTab === 'COUNTRIES' && (
          <CountryGridTab
            onOpenOverrideModal={handleOpenOverride}
            onOpenCrisisModal={handleOpenCrisis}
          />
        )}
        {activeTab === 'PLAYERS' && <PlayerRosterTab />}
        {activeTab === 'OPERATIONS' && <CrisisOperationsTab />}
        {activeTab === 'ENGINE' && <EconomicEngineTab />}
        {activeTab === 'AUCTIONS' && <AuctionControlTab />}
        {activeTab === 'AUDIT' && <LiveEventAuditTab />}
        {activeTab === 'HEALTH' && <SystemDiagnosticsTab />}
      </div>

      {/* MODAL: DIRECT STAT OVERRIDE */}
      {overrideModalTeamId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f1017] border border-[#c9a227]/50 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#222436]">
              <h3 className="text-base font-bold font-serif-heading text-slate-100 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#c9a227]" />
                Authoritative Stat Override
              </h3>
              <button 
                onClick={() => setOverrideModalTeamId(null)}
                className="text-[#8b93a6] hover:text-slate-100 text-lg font-mono"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCommitOverride} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                  Target Nation
                </label>
                <select
                  value={overrideModalTeamId}
                  onChange={(e) => {
                    setOverrideModalTeamId(e.target.value);
                    const country = teams.find(c => c.id === e.target.value);
                    if (country) {
                      setOverrideStatVal(country.stats[overrideStatKey]);
                    }
                  }}
                  className="w-full bg-[#161722] border border-[#2e3146] rounded-lg p-2.5 text-xs text-slate-100"
                >
                  {teams.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                  Statistic Portfolio
                </label>
                <select
                  value={overrideStatKey}
                  onChange={(e) => {
                    const key = e.target.value as keyof CountryStats;
                    setOverrideStatKey(key);
                    const country = teams.find(c => c.id === overrideModalTeamId);
                    if (country) {
                      setOverrideStatVal(country.stats[key]);
                    }
                  }}
                  className="w-full bg-[#161722] border border-[#2e3146] rounded-lg p-2.5 text-xs text-slate-100"
                >
                  {Object.entries(STAT_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                  New Value
                </label>
                <input
                  type="number"
                  value={overrideStatVal}
                  onChange={(e) => setOverrideStatVal(Number(e.target.value))}
                  className="w-full bg-[#161722] border border-[#2e3146] rounded-lg p-2.5 text-xs text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#222436]">
                <button
                  type="button"
                  onClick={() => setOverrideModalTeamId(null)}
                  className="px-4 py-2 rounded-lg bg-[#161722] text-slate-300 text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#1f1b0a] border border-[#c9a227] text-[#d4af37] text-xs font-mono font-bold"
                >
                  Save Override
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DIRECT CRISIS TRIGGER */}
      {crisisModalTeamId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f1017] border border-rose-500/50 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#222436]">
              <h3 className="text-base font-bold font-serif-heading text-slate-100 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                Trigger Sovereign Crisis
              </h3>
              <button 
                onClick={() => setCrisisModalTeamId(null)}
                className="text-[#8b93a6] hover:text-slate-100 text-lg font-mono"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCommitCrisis} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                  Target Nation
                </label>
                <select
                  value={crisisModalTeamId}
                  onChange={(e) => setCrisisModalTeamId(e.target.value)}
                  className="w-full bg-[#161722] border border-[#2e3146] rounded-lg p-2.5 text-xs text-slate-100"
                >
                  {teams.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                  Incident Type
                </label>
                <select
                  value={crisisModalId}
                  onChange={(e) => setCrisisModalId(e.target.value)}
                  className="w-full bg-[#161722] border border-[#2e3146] rounded-lg p-2.5 text-xs text-slate-100"
                >
                  <option value="cr_agr_drought">Severe Drought & Grain Collapse (Agriculture)</option>
                  <option value="cr_ind_grid">Substation Failure & Power Grid Blackout (Industry)</option>
                  <option value="cr_tch_cyber">Critical Cyber Infiltration on Healthcare (Tech)</option>
                  <option value="cr_zon_oil_spill">Coastal Crude Spill Contamination (Zonal)</option>
                  <option value="cr_zon_smuggling">Trans-border Rare Earth Embargo (Zonal)</option>
                  <option value="cr_world_solar_flare">Cataclysmic Solar Super-Flare EMP (World Threat)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#222436]">
                <button
                  type="button"
                  onClick={() => setCrisisModalTeamId(null)}
                  className="px-4 py-2 rounded-lg bg-[#161722] text-slate-300 text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-rose-950 border border-rose-500 text-rose-200 text-xs font-mono font-bold"
                >
                  Trigger Incident
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: RESET CONFIRMATION */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f1017] border border-rose-500/50 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="text-center space-y-2">
              <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto" />
              <h3 className="text-base font-bold font-serif-heading text-slate-100">
                Confirm Tournament Simulation Reset
              </h3>
              <p className="text-xs text-[#8b93a6]">
                This action will reset the simulation clock for the current tournament phase.
              </p>
            </div>

            <div className="flex justify-center gap-3 pt-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 rounded-lg bg-[#161722] text-slate-300 text-xs font-mono"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  await gmControlTimer('RESET');
                  setShowResetConfirm(false);
                }}
                className="px-4 py-2 rounded-lg bg-rose-900/80 hover:bg-rose-900 border border-rose-500 text-rose-100 text-xs font-mono font-bold"
              >
                Reset Simulation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADMIN PASSWORD EDIT */}
      {showAdminPasswordModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f1017] border border-[#c9a227]/50 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#222436]">
              <h3 className="text-base font-bold font-serif-heading text-slate-100 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#c9a227]" />
                Update Master Security Key
              </h3>
              <button 
                onClick={() => setShowAdminPasswordModal(false)}
                className="text-[#8b93a6] hover:text-slate-100 text-lg font-mono"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateAdminPassword} className="space-y-4">
              <div className="text-xs text-[#8b93a6] mb-2">
                Updating credentials for <span className="text-slate-200 font-bold">{currentUser?.name || 'Admin'}</span>.
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#8b93a6] block mb-1">New Security Key</label>
                <input
                  type="password"
                  value={adminPasswordInput}
                  onChange={(e) => setAdminPasswordInput(e.target.value)}
                  placeholder="Enter new master key"
                  className="w-full bg-[#13141f] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
                  required
                />
              </div>

              <div className="flex gap-3 pt-2 border-t border-[#222436]">
                <button
                  type="button"
                  onClick={() => setShowAdminPasswordModal(false)}
                  className="flex-1 py-2 rounded-lg bg-[#1a1c28] hover:bg-[#202230] text-[#8b93a6] text-xs font-bold font-mono tracking-wide transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-lg bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white text-xs font-bold font-mono tracking-wide shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-all"
                >
                  Save Key
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// Error Boundary wrapper to catch crashes in AdminCommandCenter and show them instead of a black page
class AdminErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; error: Error | null; errorInfo: ErrorInfo | null }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });
    console.error("AdminCommandCenter crashed:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 m-8 bg-red-950 border border-red-500 rounded-xl text-red-200 font-mono">
          <h2 className="text-2xl font-bold mb-4">Admin Dashboard Crashed</h2>
          <p className="mb-4">The admin dashboard encountered a critical error. Please share this error trace with the developer:</p>
          <pre className="bg-black/50 p-4 rounded overflow-auto text-xs whitespace-pre-wrap">
            {this.state.error?.toString()}
            {"\n\n"}
            {this.state.errorInfo?.componentStack}
          </pre>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-red-800 hover:bg-red-700 rounded text-white font-bold"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export const AdminCommandCenterWithBoundary: React.FC = () => (
  <AdminErrorBoundary>
    <AdminCommandCenter />
  </AdminErrorBoundary>
);
