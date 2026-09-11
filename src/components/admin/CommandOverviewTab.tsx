import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore.js';
import { 
  PHASE_NAMES, 
  GamePhase,
  ActiveCrisisIncident,
  ActiveOperationData,
  ServerEventFeedItem 
} from '../../types.js';
import { DEVELOPMENT_ACTIONS } from '../../data/actions.js';
import { 
  Play, 
  Pause, 
  Clock, 
  ShieldAlert, 
  Users, 
  Flame, 
  Radio, 
  Activity, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  Send,
  Zap,
  Globe,
  Globe2,
  Layers,
  ArrowRight
} from 'lucide-react';

export const CommandOverviewTab: React.FC<{ onSelectTab: (tab: any) => void }> = ({ onSelectTab }) => {
  const {
    gameState,
    teams,
    gmSetPhase,
    gmControlTimer,
    gmSetThreat,
    gmAssignCrisis,
    gmBroadcastAnnouncement,
  } = useGameStore();

  const [broadcastText, setBroadcastText] = useState('');
  const [isSendingAnnouncement, setIsSendingAnnouncement] = useState(false);

  // Quick Directive Modal state
  const [showDirectiveModal, setShowDirectiveModal] = useState(false);
  const [selectedCountryForDirective, setSelectedCountryForDirective] = useState('');
  const [directiveTitle, setDirectiveTitle] = useState('Emergency Industrial Mobilization');
  const [directiveDuration, setDirectiveDuration] = useState(60);

  const [showCreateTeamModal, setShowCreateTeamModal] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamZone, setNewTeamZone] = useState('zone_a');
  const { gmCreateTeam } = useGameStore();

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim()) return;
    await gmCreateTeam(newTeamName.trim(), newTeamZone);
    setNewTeamName('');
    setShowCreateTeamModal(false);
  };

  const match = gameState || {
    phase: 'SETUP' as GamePhase,
    timerSeconds: 300,
    isTimerRunning: false,
    threatMeter: 75,
  };

  let occupiedSlotsCount = 0;
  let readyCountriesCount = 0;
  teams.forEach(team => {
    if (team.isReady) readyCountriesCount++;
    ['PRIME_MINISTER', 'FINANCE_MINISTER', 'HEALTH_ENVIRONMENT_MINISTER', 'INFRASTRUCTURE_TRANSPORT_MINISTER'].forEach(role => {
      if (team.players && team.players[role]) occupiedSlotsCount++;
    });
  });

  const occupiedSlots = occupiedSlotsCount;
  const totalSlots = teams.length * 4;
  const totalCountries = teams.length;
  const readyCountries = readyCountriesCount;

  const formatMinutesSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastText.trim()) return;
    setIsSendingAnnouncement(true);
    await gmBroadcastAnnouncement(broadcastText.trim());
    setBroadcastText('');
    setIsSendingAnnouncement(false);
  };

  const phases: { key: GamePhase; label: string; desc: string }[] = [
    { key: 'SETUP', label: 'Sovereign Mobilization', desc: 'Cabinet formation & briefing' },
    { key: 'GENERAL_CRISIS', label: 'National Crisis Escalation', desc: 'Isolated crisis response' },
    { key: 'ZONAL_CRISIS', label: 'Regional Treaties & Bilateral Trade', desc: 'Regional bilateral pacts' },
    { key: 'WORLD_THREAT', label: 'Planetary Threat & Global Council', desc: 'Global threat containment' },
    { key: 'FINAL_SCORING', label: 'Summit Reckoning & Awards', desc: 'Debrief & final scoring' },
  ];

  // Dynamically compute active crises from all teams
  const activeCrisesList = teams.flatMap(team => {
    if (team.activeCrisis) {
      return [{ ...team.activeCrisis, countryId: team.id, countryName: team.name }];
    }
    return [];
  });

  // Dynamically compute active operations from all teams' activeProjects
  const activeOperationsList = teams.flatMap(team => {
    if (team.activeProjects && team.activeProjects.length > 0) {
      return team.activeProjects.map(proj => {
        const actionDef = DEVELOPMENT_ACTIONS.find(a => a.id === proj.actionId);
        return {
          id: proj.id,
          actionTitle: actionDef ? actionDef.title : 'Unknown Directive',
          countryName: team.name,
          playerName: 'Cabinet', // Approximated
          role: actionDef ? actionDef.role : 'UNKNOWN',
          remainingSeconds: proj.remainingSeconds,
          totalSeconds: proj.durationSeconds,
        };
      });
    }
    return [];
  });

  return (
    <div className="space-y-6">
      {/* 1. TOP OPERATIONAL STAT CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Match State */}
        <div className="bg-[#0f1017] border border-[#26283b] rounded-xl p-3.5 flex flex-col justify-between hover:border-[#c9a227]/40 transition-colors">
          <div className="flex items-center justify-between text-[#8b93a6] text-[11px] font-mono uppercase tracking-wider">
            <span>Match State</span>
            <Activity className="w-3.5 h-3.5 text-[#c9a227]" />
          </div>
          <div className="my-1.5">
            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-mono font-bold ${
              match.isTimerRunning 
                ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-400' 
                : match.phase === 'SETUP'
                ? 'bg-indigo-950/60 border border-indigo-500/40 text-indigo-300'
                : 'bg-amber-950/60 border border-amber-500/40 text-amber-400'
            }`}>
              {match.isTimerRunning ? <Play className="w-3 h-3 fill-current" /> : match.phase === 'SETUP' ? <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" /> : <Pause className="w-3 h-3 fill-current" />}
              {match.isTimerRunning ? 'RUNNING' : match.phase === 'SETUP' ? 'WAITING' : 'PAUSED'}
            </span>
          </div>
          <div className="text-[11px] text-[#8b93a6] flex items-center justify-between">
            <span>Clock:</span>
            <span className="font-mono text-slate-200">{match.isTimerRunning ? 'ACTIVE' : 'STOPPED'}</span>
          </div>
        </div>

        {/* Phase Clock */}
        <div className="bg-[#0f1017] border border-[#26283b] rounded-xl p-3.5 flex flex-col justify-between hover:border-[#c9a227]/40 transition-colors">
          <div className="flex items-center justify-between text-[#8b93a6] text-[11px] font-mono uppercase tracking-wider">
            <span>Phase Clock</span>
            <Clock className="w-3.5 h-3.5 text-[#c9a227]" />
          </div>
          <div className="my-1">
            <span className="text-2xl font-bold font-mono text-[#d4af37] tracking-tight">
              {formatMinutesSeconds(match.timerSeconds)}
            </span>
          </div>
          <div className="text-[11px] text-[#8b93a6] flex items-center justify-between">
            <span>Match Time:</span>
            <span className="font-mono text-slate-200"></span>
          </div>
        </div>

        {/* Player Seats */}
        <div 
          onClick={() => onSelectTab('PLAYERS')}
          className="bg-[#0f1017] border border-[#26283b] rounded-xl p-3.5 flex flex-col justify-between hover:border-[#c9a227]/60 cursor-pointer transition-colors group"
        >
          <div className="flex items-center justify-between text-[#8b93a6] text-[11px] font-mono uppercase tracking-wider">
            <span>Player Seats</span>
            <Users className="w-3.5 h-3.5 text-[#c9a227] group-hover:scale-110 transition-transform" />
          </div>
          <div className="my-1">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold font-mono text-slate-100">
                {occupiedSlots}
              </span>
              <span className="text-xs font-mono text-[#8b93a6]">/ {totalSlots} slots</span>
            </div>
          </div>
          <div className="w-full bg-[#1a1c27] h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-[#c9a227] h-full transition-all duration-300"
              style={{ width: `${Math.min(100, totalSlots > 0 ? (occupiedSlots / totalSlots) * 100 : 0)}%` }}
            />
          </div>
        </div>

        {/* Ready Countries */}
        <div 
          onClick={() => onSelectTab('COUNTRIES')}
          className="bg-[#0f1017] border border-[#26283b] rounded-xl p-3.5 flex flex-col justify-between hover:border-[#c9a227]/60 cursor-pointer transition-colors group"
        >
          <div className="flex items-center justify-between text-[#8b93a6] text-[11px] font-mono uppercase tracking-wider">
            <span>Nations Ready</span>
            <Globe className="w-3.5 h-3.5 text-[#c9a227] group-hover:scale-110 transition-transform" />
          </div>
          <div className="my-1">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold font-mono text-slate-100">
                {readyCountries}
              </span>
              <span className="text-xs font-mono text-[#8b93a6]">/ {totalCountries}</span>
            </div>
          </div>
          <div className="text-[11px] text-[#8b93a6]">
            {readyCountries === totalCountries ? (
              <span className="text-emerald-400 flex items-center gap-1 font-mono">
                <CheckCircle2 className="w-3 h-3" /> All Nations Ready
              </span>
            ) : (
              <span className="text-amber-400 font-mono">
                {totalCountries - readyCountries} Awaiting Ready
              </span>
            )}
          </div>
        </div>

        {/* Threat Level */}
        <div 
          onClick={() => onSelectTab('ENGINE')}
          className="bg-[#0f1017] border border-[#26283b] rounded-xl p-3.5 flex flex-col justify-between hover:border-[#c9a227]/60 cursor-pointer transition-colors group"
        >
          <div className="flex items-center justify-between text-[#8b93a6] text-[11px] font-mono uppercase tracking-wider">
            <span>Global Threat</span>
            <Flame className="w-3.5 h-3.5 text-rose-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="my-1 flex items-baseline gap-1.5">
            <span className={`text-2xl font-bold font-mono ${
              match.threatMeter >= 80 ? 'text-rose-400' : match.threatMeter >= 50 ? 'text-amber-400' : 'text-emerald-400'
            }`}>
              {match.threatMeter}%
            </span>
            <span className="text-[10px] font-mono text-[#8b93a6]">
              {match.threatMeter >= 80 ? 'CRITICAL' : match.threatMeter >= 50 ? 'ELEVATED' : 'STABLE'}
            </span>
          </div>
          <div className="w-full bg-[#1a1c27] h-1.5 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-300 ${
                match.threatMeter >= 80 ? 'bg-rose-500' : match.threatMeter >= 50 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(100, match.threatMeter)}%` }}
            />
          </div>
        </div>

        {/* Active Incidents & Directives */}
        <div 
          onClick={() => onSelectTab('OPERATIONS')}
          className="bg-[#0f1017] border border-[#26283b] rounded-xl p-3.5 flex flex-col justify-between hover:border-[#c9a227]/60 cursor-pointer transition-colors group"
        >
          <div className="flex items-center justify-between text-[#8b93a6] text-[11px] font-mono uppercase tracking-wider">
            <span>Live Incidents</span>
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="my-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-amber-400">
              {activeCrisesList.length}
            </span>
            <span className="text-xs font-mono text-[#8b93a6]">
              / {activeOperationsList.length} ops
            </span>
          </div>
          <div className="text-[11px] text-[#8b93a6] font-mono truncate">
            Perimeter Secure
          </div>
        </div>
      </div>

      {/* 2. MAIN MISSION CONTROL SPLIT: PHASE TIMELINE & DIRECTIVE LAUNCHER */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Phase Progression & Direct Action Hub */}
        <div className="lg:col-span-2 space-y-6">
          {/* Phase Control Card */}
          <div className="bg-[#0e0f16] border border-[#222436] rounded-2xl p-5 shadow-lg relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#1b1d2c]">
              <div>
                <h3 className="text-sm font-bold font-serif-heading text-slate-100 uppercase tracking-wider flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#c9a227]" />
                  Tournament Phase Architecture
                </h3>
                <p className="text-xs text-[#8b93a6]">
                  Synchronously transitions authoritative simulation rules, crises, and council capabilities across all registered sovereign nations.
                </p>
              </div>
              <span className="text-xs font-mono text-[#d4af37] bg-[#1a180f] px-2.5 py-1 rounded border border-[#c9a227]/30">
                CURRENT: {PHASE_NAMES[match.phase]}
              </span>
            </div>

            {/* Stepped Phases Timeline */}
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
              {phases.map((p, idx) => {
                const isCurrent = match.phase === p.key;
                return (
                  <button
                    key={p.key}
                    onClick={() => gmSetPhase(p.key)}
                    className={`text-left p-3 rounded-xl border transition-all relative ${
                      isCurrent
                        ? 'bg-[#1b190f] border-[#c9a227] shadow-[0_0_15px_rgba(201,162,39,0.15)] ring-1 ring-[#c9a227]/50'
                        : 'bg-[#12131c] border-[#222436] hover:border-[#383a54] opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono mb-1">

                      <span className={isCurrent ? 'text-[#d4af37] font-bold' : 'text-[#6f768b]'}>
                        STAGE 0{idx}
                      </span>
                      {isCurrent && (
                        <span className="w-2 h-2 rounded-full bg-[#d4af37] animate-ping" />
                      )}
                    </div>
                    <div className="text-xs font-bold text-slate-100 mb-1 leading-tight">
                      {p.label.split(':')[1] || p.label}
                    </div>
                    <div className="text-[10px] text-[#8b93a6] line-clamp-2 leading-relaxed">
                      {p.desc}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quick Phase Timer Adjusters */}
            <div className="mt-4 pt-4 border-t border-[#1b1d2c] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-[#8b93a6] font-mono text-[11px]">Adjust Clock:</span>
              </div>

              <div className="flex items-center gap-2">
                {!match.isTimerRunning ? (
                  <button
                    onClick={() => gmControlTimer('START')}
                    className="px-4 py-2 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/60 text-emerald-300 text-xs font-mono font-bold flex items-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.2)] transition-colors"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Resume Clock
                  </button>
                ) : (
                  <button
                    onClick={() => gmControlTimer('PAUSE')}
                    className="px-4 py-2 rounded-xl bg-amber-950/80 hover:bg-amber-900 border border-amber-500/60 text-amber-300 text-xs font-mono font-bold flex items-center gap-1.5 shadow-[0_0_15px_rgba(245,158,11,0.2)] transition-colors"
                  >
                    <Pause className="w-3.5 h-3.5 fill-current" />
                    Pause Clock
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Active In-Flight Directives & Crises Live Monitor */}
          <div className="bg-[#0e0f16] border border-[#222436] rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#1b1d2c]">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-bold font-serif-heading text-slate-100 uppercase tracking-wider">
                  Active In-Flight Directives & Crisis Incidents
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowDirectiveModal(true)}
                  className="px-2.5 py-1 rounded bg-[#1b1d2a] hover:bg-[#222436] border border-[#3b3e58] text-[#d4af37] text-[11px] font-mono font-bold flex items-center gap-1"
                >
                  <Zap className="w-3 h-3" /> Launch Directive
                </button>
                <button
                  onClick={() => setShowCreateTeamModal(true)}
                  className="px-2.5 py-1 rounded bg-[#1b1d2a] hover:bg-[#222436] border border-[#3b3e58] text-[#8b93a6] hover:text-slate-200 text-[11px] font-mono font-bold flex items-center gap-1"
                >
                  <Globe2 className="w-3 h-3" /> Create Nation
                </button>
              </div>
            </div>

            {activeCrisesList.length === 0 && activeOperationsList.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#8b93a6] font-mono border border-dashed border-[#222436] rounded-xl">
                No active crises or sovereign operations currently running. All national sectors operating within baseline variance.
              </div>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1 mt-4">
                {activeCrisesList.map(c => (
                  <div key={c.id || c.crisisId} className="p-3 bg-[#13141f] border border-rose-500/40 rounded-xl flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-100">{c.title}</span>
                        <span className="text-xs font-semibold text-[#c9a227]">[{c.countryName}]</span>
                      </div>
                      <span className="text-[10px] font-mono text-[#8b93a6]">
                        CRISIS • {c.mitigationRate || 0}% Mitigated
                      </span>
                    </div>
                  </div>
                ))}
                {activeOperationsList.map(op => (
                  <div key={op.id} className="p-3 bg-[#13141f] border border-[#2b2e42] rounded-xl flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-100">{op.actionTitle}</span>
                        <span className="text-xs font-semibold text-[#c9a227]">[{op.countryName}]</span>
                      </div>
                      <span className="text-[10px] font-mono text-[#8b93a6]">
                        OPERATION
                      </span>
                    </div>
                    <span className="text-xs font-mono font-bold text-[#d4af37]">
                      {op.remainingSeconds}s
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Live Global Dispatch & Incident Feed */}
        <div className="space-y-6">
          {/* Global Directive Broadcaster */}
          <div className="bg-[#0e0f16] border border-[#222436] rounded-2xl p-5 shadow-lg">
            <h3 className="text-sm font-bold font-serif-heading text-slate-100 uppercase tracking-wider mb-2 flex items-center gap-2">
              <Radio className="w-4 h-4 text-[#c9a227]" />
              UN Command Global Directive
            </h3>
            <p className="text-xs text-[#8b93a6] mb-3">
              Transmits an authoritative banner and audible alert to all 40 connected ministerial screens.
            </p>
            <form onSubmit={handleBroadcast} className="space-y-3">
              <textarea
                value={broadcastText}
                onChange={(e) => setBroadcastText(e.target.value)}
                placeholder="Type global mandate, crisis instruction, or council convening directive..."
                rows={3}
                className="w-full bg-[#13141f] border border-[#26283b] rounded-xl p-3 text-xs text-slate-100 placeholder-[#555a6d] focus:outline-none focus:border-[#c9a227]"
              />
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-[#8b93a6] font-mono">
                  Channel: <strong className="text-slate-200">ALL NATIONS</strong>
                </span>
                <button
                  type="submit"
                  disabled={!broadcastText.trim() || isSendingAnnouncement}
                  className="px-3.5 py-1.5 rounded-lg bg-[#1f1b0a] hover:bg-[#2d270d] border border-[#c9a227] text-[#d4af37] text-xs font-mono font-bold flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  Broadcast
                </button>
              </div>
            </form>
          </div>

          {/* Global Diplomatic Web */}
          <div className="bg-[#12131c] border border-[#2e3144] rounded-2xl p-5 shadow-lg mb-6">
            <span className="text-xs font-bold uppercase tracking-wider text-[#d4af37] block mb-4">
              Global Diplomatic Web
            </span>
            <div className="flex flex-wrap gap-3">
              {(match.treaties || []).filter(t => t.status === 'ACTIVE').length === 0 ? (
                <div className="text-xs text-[#8b93a6] italic">No active formal treaties on the global registry.</div>
              ) : (
                (match.treaties || []).filter(t => t.status === 'ACTIVE').map(t => (
                  <div key={t.id} className={`px-3 py-2 rounded border text-xs font-semibold ${
                    t.type === 'ALLIANCE' ? 'bg-indigo-950/40 border-indigo-500/40 text-indigo-300' :
                    t.type === 'NON_AGGRESSION' ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300' :
                    'bg-rose-950/40 border-rose-500/40 text-rose-300'
                  }`}>
                    {t.type === 'ALLIANCE' && '🤝 Alliance: '}
                    {t.type === 'NON_AGGRESSION' && '🕊️ Non-Aggression: '}
                    {t.type === 'EMBARGO' && '🚫 Embargo: '}
                    {t.fromTeamName} & {t.toTeamName}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Real-time Server Event Stream */}
          <div className="bg-[#0e0f16] border border-[#222436] rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#1b1d2c]">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#c9a227]" />
                <h3 className="text-sm font-bold font-serif-heading text-slate-100 uppercase tracking-wider">
                  Live Event Stream
                </h3>
              </div>
            </div>

            <div className="py-6 text-center text-xs text-[#8b93a6] font-mono">
              Awaiting match simulation events...
            </div>
          </div>
        </div>
      </div>

      {/* QUICK DIRECTIVE MODAL */}
      {showDirectiveModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f1017] border border-[#c9a227]/50 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#222436]">
              <h3 className="text-base font-bold font-serif-heading text-slate-100 flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#c9a227]" />
                Dispatch In-Flight Sovereign Directive
              </h3>
              <button 
                onClick={() => setShowDirectiveModal(false)}
                className="text-[#8b93a6] hover:text-slate-100 text-lg font-mono"
              >
                ✕
              </button>
            </div>

            <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                  Target Sovereign Country
                </label>
                <select
                  value={selectedCountryForDirective}
                  onChange={(e) => setSelectedCountryForDirective(e.target.value)}
                  required
                  className="w-full bg-[#161722] border border-[#2e3146] rounded-lg p-2.5 text-xs text-slate-100"
                >
                  <option value="">Select country...</option>
                  {teams.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                  Operation Title
                </label>
                <input
                  type="text"
                  value={directiveTitle}
                  onChange={(e) => setDirectiveTitle(e.target.value)}
                  className="w-full bg-[#161722] border border-[#2e3146] rounded-lg p-2.5 text-xs text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                  Duration (Seconds)
                </label>
                <input
                  type="number"
                  value={directiveDuration}
                  onChange={(e) => setDirectiveDuration(Number(e.target.value))}
                  min={10}
                  max={300}
                  className="w-full bg-[#161722] border border-[#2e3146] rounded-lg p-2.5 text-xs text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#222436]">
                <button
                  type="button"
                  onClick={() => setShowDirectiveModal(false)}
                  className="px-4 py-2 rounded-lg bg-[#161722] text-slate-300 text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#1f1b0a] border border-[#c9a227] text-[#d4af37] text-xs font-mono font-bold flex items-center gap-1.5"
                >
                  <Zap className="w-3.5 h-3.5" /> Dispatch Operation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE NATION MODAL */}
      {showCreateTeamModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f1017] border border-[#c9a227]/50 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#222436]">
              <h3 className="text-base font-bold font-serif-heading text-slate-100 flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-[#c9a227]" />
                Found Sovereign Nation
              </h3>
              <button 
                onClick={() => setShowCreateTeamModal(false)}
                className="text-[#8b93a6] hover:text-slate-100 text-lg font-mono"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTeam} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                  Nation Name
                </label>
                <input
                  type="text"
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  placeholder="e.g. United States"
                  required
                  className="w-full bg-[#161722] border border-[#2e3146] rounded-lg p-2.5 text-xs text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                  Global Zone
                </label>
                <select
                  value={newTeamZone}
                  onChange={(e) => setNewTeamZone(e.target.value)}
                  className="w-full bg-[#161722] border border-[#2e3146] rounded-lg p-2.5 text-xs text-slate-100"
                >
                  <option value="zone_a">Zone A (Americas)</option>
                  <option value="zone_b">Zone B (EMEA)</option>
                  <option value="zone_c">Zone C (APAC)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#222436]">
                <button
                  type="button"
                  onClick={() => setShowCreateTeamModal(false)}
                  className="px-4 py-2 rounded-lg bg-[#161722] text-slate-300 text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#1f1b0a] border border-[#c9a227] text-[#d4af37] text-xs font-mono font-bold flex items-center gap-1.5"
                >
                  <Globe2 className="w-3.5 h-3.5" /> Initialize Nation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
