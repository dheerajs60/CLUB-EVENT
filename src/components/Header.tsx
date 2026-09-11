import React from 'react';
import { useGameStore } from '../store/gameStore.js';
import { useNavigate } from 'react-router-dom';
import { HexagonLogo } from './HexagonLogo.js';
import { PHASE_NAMES, ROLE_SHORT_LABELS, GamePhase } from '../types.js';
import { 
  ShieldAlert, 
  Clock, 
  Trophy, 
  Settings, 
  LogOut, 
  Radio, 
  AlertTriangle 
} from 'lucide-react';
import { GameIconThreat, GameIconReputation } from './icons/GameIcons.js';

export const Header: React.FC = () => {
  const {
    currentUser,
    gameState,
    teams,
    logout,
    setGmModalOpen,
    setLeaderboardOpen,
    isLeaderboardOpen,
    isConnected,
    triggerPhaseTransition,
  } = useGameStore();

  const currentTeam = currentUser && !currentUser.isGm
    ? teams.find((t) => t.id === currentUser.teamId)
    : null;

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const phases: GamePhase[] = ['SETUP', 'GENERAL_CRISIS', 'ZONAL_CRISIS', 'WORLD_THREAT', 'FINAL_SCORING'];
  const currentPhaseIndex = gameState ? phases.indexOf(gameState.phase) : 0;
  const navigate = useNavigate();

  return (
    <header id="main_header" className="sticky top-0 z-40 bg-[#0d0e16]/95 backdrop-blur-md border-b border-[#232533] text-[#8b93a6] shadow-xl">
      {/* Top Banner Announcement if active */}
      {gameState?.announcement && (
        <div id="global_announcement_banner" className="bg-[#191508] border-b border-[#c9a227]/30 px-4 py-1.5 text-xs text-[#d4af37] flex items-center justify-center gap-2 font-mono">
          <AlertTriangle className="w-3.5 h-3.5 text-[#c9a227] shrink-0" />
          <span className="font-semibold tracking-wide truncate">{gameState.announcement}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand & Crest */}
        <div className="flex items-center gap-3">
          <HexagonLogo size="sm" showGlow />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-bold tracking-widest text-slate-100 font-serif-heading uppercase">
                Global Governance Crisis
              </h1>
              <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold tracking-wider uppercase ${
                isConnected ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/60' : 'bg-rose-950/60 text-rose-400 border border-rose-800/60'
              }`}>
                <Radio className={`w-2.5 h-2.5 ${isConnected ? 'animate-pulse' : ''}`} />
                {isConnected ? 'LIVE SYNC' : 'OFFLINE'}
              </span>
            </div>
            <p className="text-[11px] text-[#8b93a6] hidden sm:block font-mono">Multilateral Strategic Summit</p>
          </div>
        </div>

        {/* Center: Phase Tracker & Authoritative Clock */}
        <div className="flex items-center gap-2.5 sm:gap-5">
          {/* Phase Badge & Briefing Launcher */}
          <button
            id="header_phase_briefing_btn"
            type="button"
            onClick={() => {
              if (gameState?.phase) {
                triggerPhaseTransition(gameState.phase, null, true);
              }
            }}
            title="Click to view Sovereign Phase Directives & Imperial Mandate"
            className="hidden md:flex items-center gap-1.5 bg-[#12131c] hover:bg-[#1a1c2b] border border-[#232533] hover:border-[#c9a227]/40 rounded-full px-3 py-1 text-xs transition-all shadow-sm group cursor-pointer"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#c9a227] animate-pulse" />
            <span className="text-[#8b93a6] group-hover:text-[#a5afc5]">Summit Stage:</span>
            <span className="font-bold text-[#d4af37] font-serif-heading group-hover:text-[#f3e5ab]">
              {gameState ? PHASE_NAMES[gameState.phase] : 'Mobilization'}
            </span>
            <span className="text-[9px] text-[#c9a227]/70 font-mono group-hover:text-[#c9a227]">✦</span>
          </button>

          {/* Authoritative Countdown Clock */}
          <div id="game_clock_widget" className="flex items-center gap-2 bg-[#0a0a0f] border border-[#232533] rounded-xl px-3 py-1.5 shadow-inner">
            <Clock className={`w-4 h-4 ${gameState?.isTimerRunning ? 'text-[#c9a227] animate-spin-slow' : 'text-[#555a6d]'}`} />
            <div className="flex flex-col items-start leading-none">
              <span className="font-mono text-base font-bold text-slate-100 tracking-wider">
                {gameState ? formatTimer(gameState.timerSeconds) : '20:00'}
              </span>
              <span className="text-[8px] uppercase font-bold text-[#555a6d] tracking-wider">
                {gameState?.isTimerRunning ? 'Clock Running' : 'Clock Paused'}
              </span>
            </div>
          </div>

          {/* Threat Meter Pill */}
          <div id="threat_meter_pill" className={`flex items-center gap-2 bg-[#0a0a0f] border rounded-xl px-2.5 py-1.5 transition-all ${
            (gameState?.threatMeter || 0) > 80 ? 'border-rose-500/80 shadow-[0_0_15px_rgba(244,63,94,0.4)] animate-pulse' : 'border-[#232533]'
          }`}>
            <GameIconThreat className={`w-5 h-5 shrink-0 ${
              (gameState?.threatMeter || 0) > 80 ? 'animate-bounce' : ''
            }`} />
            <div className="leading-none">
              <div className="text-[8px] uppercase font-bold text-[#555a6d] tracking-wider">Threat Meter</div>
              <div className={`text-sm font-extrabold font-mono ${
                (gameState?.threatMeter || 0) > 80 ? 'text-rose-400' : 'text-[#d4af37]'
              }`}>
                {gameState?.threatMeter ?? 75}%
              </div>
            </div>
          </div>
        </div>

        {/* Right: User Identity & Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Leaderboard Toggle */}
          <button
            id="toggle_leaderboard_btn"
            onClick={() => setLeaderboardOpen(!isLeaderboardOpen)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              isLeaderboardOpen 
                ? 'bg-[#181a28] border-[#c9a227] text-[#d4af37]' 
                : 'bg-[#12131c] border-[#232533] text-[#8b93a6] hover:bg-[#181a28] hover:text-slate-200'
            }`}
            title="Toggle Live Leaderboard"
          >
            <GameIconReputation className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Rankings</span>
          </button>

          {/* Game Master Portal Shortcut */}
          <button
            id="open_gm_console_btn"
            onClick={() => setGmModalOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#171926] border border-[#c9a227]/30 text-[#d4af37] hover:border-[#c9a227] hover:bg-[#1f2233] transition-colors cursor-pointer"
            title="Game Master Console"
          >
            <Settings className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">GM Console</span>
          </button>

          {/* Current User Info or Logout */}
          {currentUser ? (
            <div className="flex items-center gap-2 pl-2 border-l border-[#232533]">
              <div className="text-right hidden sm:block">
                <div className="text-xs font-bold text-slate-100 font-serif-heading truncate max-w-[130px]">
                  {currentUser.isGm ? 'Game Master' : currentTeam?.name || 'Observer'}
                </div>
                <div className="text-[10px] text-[#c9a227] font-mono">
                  {currentUser.isGm ? 'Simulation Admin' : (ROLE_SHORT_LABELS[currentUser.role as keyof typeof ROLE_SHORT_LABELS] || currentUser.role)}
                </div>
              </div>

              <button
                id="user_logout_btn"
                onClick={() => { logout(); navigate('/login'); }}
                className="p-1.5 rounded-lg text-[#8b93a6] hover:text-rose-400 hover:bg-[#171926] transition-colors cursor-pointer"
                title="Exit Cabinet / Switch Account"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {/* Phase progress strip */}
      <div className="grid grid-cols-5 h-[2px] bg-[#0a0a0f]">
        {phases.map((p, idx) => (
          <div
            key={p}
            className={`h-full transition-all duration-500 ${
              idx < currentPhaseIndex
                ? 'bg-[#c9a227]/60'
                : idx === currentPhaseIndex
                ? 'bg-[#d4af37] shadow-[0_0_8px_#d4af37]'
                : 'bg-[#181924]'
            }`}
          />
        ))}
      </div>
    </header>
  );
};
