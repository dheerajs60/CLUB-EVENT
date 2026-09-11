import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { HexagonLogo } from './HexagonLogo.js';
import { 
  Crown, 
  Coins, 
  Leaf, 
  Truck, 
  CheckCircle2, 
  Clock, 
  Users, 
  LogOut, 
  Shield, 
  Radio, 
  ChevronRight, 
  Sparkles, 
  Zap,
  Globe2,
  AlertCircle,
  Copy,
  Check,
  UserPlus,
  UserMinus,
  Briefcase
} from 'lucide-react';
import { Role, ROLE_LABELS, ROLE_DESCRIPTIONS, ROLE_SHORT_LABELS, STAT_LABELS, STAT_UNITS } from '../types.js';

const ROLE_ICONS: Record<string, any> = {
  PRIME_MINISTER: Crown,
  FINANCE_MINISTER: Coins,
  HEALTH_ENVIRONMENT_MINISTER: Leaf,
  INFRASTRUCTURE_TRANSPORT_MINISTER: Truck,
  // Regional aliases
  STATE_NORTH_MINISTER: Coins,
  STATE_COAST_MINISTER: Truck,
  STATE_HEARTLAND_MINISTER: Leaf,
  MINISTER_AGRI: Coins,
  MINISTER_INDUSTRY: Truck,
  MINISTER_TECH: Leaf,
};

const CANONICAL_PORTFOLIOS: { role: Role; label: string; short: string; icon: any; desc: string }[] = [
  {
    role: 'FINANCE_MINISTER',
    label: 'Finance Minister',
    short: 'MIN. FINANCE',
    icon: Coins,
    desc: 'Treasury reserves, national budgets, international commerce & grain market stability.'
  },
  {
    role: 'HEALTH_ENVIRONMENT_MINISTER',
    label: 'Health & Environment Minister',
    short: 'MIN. HEALTH & ENV',
    icon: Leaf,
    desc: 'Public healthcare resilience, environmental mitigation & planetary crisis relief.'
  },
  {
    role: 'INFRASTRUCTURE_TRANSPORT_MINISTER',
    label: 'Infrastructure & Transport Minister',
    short: 'MIN. INFRA & TRANS',
    icon: Truck,
    desc: 'Energy grids, automated logistics networks, transport arteries & industrial output.'
  }
];

export const PlayerLobbyView: React.FC = () => {
  const { 
    playerAccount, 
    lobbyCabinet, 
    teams, 
    gameState, 
    nationsSummary,
    toggleLobbyReady, 
    playerLogout, 
    checkPlayerSession,
    assignMinisterRole,
    removeCabinetMember,
    fetchNationsSummary,
    navigateTo,
  } = useGameStore();

  const [isTogglingReady, setIsTogglingReady] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [assigningRoleFor, setAssigningRoleFor] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Poll / refresh cabinet periodically
  useEffect(() => {
    checkPlayerSession();
    fetchNationsSummary();
    const interval = setInterval(() => {
      checkPlayerSession();
      fetchNationsSummary();
    }, 4000);
    return () => clearInterval(interval);
  }, [checkPlayerSession, fetchNationsSummary]);

  if (!playerAccount) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4">
        <div className="text-center text-xs text-[#7d869e] flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-[#c9a227] border-t-transparent rounded-full animate-spin" />
          <span>Restoring sovereign delegate session...</span>
        </div>
      </div>
    );
  }

  // Find the player's team
  const currentTeam = teams.find((t) => t.id === playerAccount.teamId);
  const flag = currentTeam?.emblem || '🏛️';
  const RoleIcon = ROLE_ICONS[playerAccount.role] || Crown;
  const isPrimeMinister = playerAccount.role === 'PRIME_MINISTER';

  // Compute cabinet ready count
  const readyCount = lobbyCabinet.filter(m => m.isReady).length;
  const occupiedCount = lobbyCabinet.filter(m => m.isOccupied).length;

  const handleToggleReady = async () => {
    setIsTogglingReady(true);
    await toggleLobbyReady(!playerAccount.isReady);
    setIsTogglingReady(false);
  };

  const handleCopyCode = () => {
    if (playerAccount.teamCode) {
      navigator.clipboard.writeText(playerAccount.teamCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2200);
    }
  };

  const handleAssignRole = async (targetPlayerId: string, role: Role) => {
    setActionError(null);
    const res = await assignMinisterRole(targetPlayerId, role);
    if (!res.success) {
      setActionError(res.error || 'Failed to appoint minister');
    } else {
      setAssigningRoleFor(null);
    }
  };

  const handleRemoveMember = async (targetPlayerId: string) => {
    if (!window.confirm('Are you sure you want to remove this member from the sovereign delegation?')) return;
    setActionError(null);
    const res = await removeCabinetMember(targetPlayerId);
    if (!res.success) {
      setActionError(res.error || 'Failed to remove member');
    }
  };

  const isMatchRunning = gameState && gameState.phase !== 'SETUP' && gameState.phase !== 'FINAL_SCORING';

  // Unassigned teammates who joined the nation with the code
  const unassignedTeammates = currentTeam?.unassignedMembers || [];

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#8b93a6] flex flex-col font-sans selection:bg-[#c9a227] selection:text-[#0a0a0f] relative overflow-x-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(201,162,39,0.06),_transparent_70%)] pointer-events-none" />

      {/* Top Header */}
      <header className="border-b border-[#1a1c27] bg-[#0c0d14]/90 backdrop-blur sticky top-0 z-20 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <HexagonLogo size={28} color="#c9a227" />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif tracking-widest text-sm text-[#e5e7eb] font-semibold">
                CHAINQUEST
              </span>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-[#1c1e2b] text-[#c9a227] border border-[#2d3145]">
                Summit Lobby
              </span>
            </div>
            <p className="text-[10px] text-[#6b7389] font-mono">
              DELEGATION: {playerAccount.teamName.toUpperCase()} ({playerAccount.teamCode})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#141622] border border-[#212435] text-xs">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span className="text-[#a4adcb] font-mono">
              Status: {gameState?.isTimerRunning ? 'SUMMIT IN PROGRESS' : 'AWAITING CONVENING'}
            </span>
          </div>

          <button
            onClick={playerLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#26293a] hover:border-[#522126] hover:bg-[#261215] text-[#868fa6] hover:text-[#ff8080] text-xs transition-all cursor-pointer"
            title="Leave Lobby and Relinquish Seat"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Relinquish Seat</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex-1 flex flex-col gap-6 relative z-10">
        
        {/* Action Error Alert */}
        {actionError && (
          <div className="p-3.5 bg-[#261215] border border-[#522126] text-[#ff8080] rounded-xl text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{actionError}</span>
            </div>
            <button onClick={() => setActionError(null)} className="text-[#ff8080] hover:underline text-xs">
              Dismiss
            </button>
          </div>
        )}

        {/* National Banner Card */}
        <section className="bg-gradient-to-r from-[#12141f] via-[#10121a] to-[#12141f] border border-[#242738] rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#c9a227] to-transparent" />

          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="flex items-center gap-4 sm:gap-6">
              <div className="text-4xl sm:text-5xl p-4 bg-[#181b28] border border-[#292d40] rounded-2xl shadow-inner flex items-center justify-center">
                {flag}
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs uppercase font-mono px-2 py-0.5 rounded bg-[#1f2233] text-[#c9a227] border border-[#32364e]">
                    Code: {playerAccount.teamCode}
                  </span>
                  <span className="text-xs text-[#737b92] font-mono">
                    Zone: {currentTeam?.zoneName || 'Global Grid'}
                  </span>
                  {currentTeam?.isReady ? (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      NATION READY (4/4)
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30">
                      ASSEMBLING CABINET
                    </span>
                  )}
                </div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#f3f4f6] tracking-wide">
                  {playerAccount.teamName}
                </h1>
                <p className="text-xs text-[#828ba3] mt-1">
                  Sovereign Nation Charter • 4 Constitutional Cabinet Portfolios
                </p>
              </div>
            </div>

            {/* Quick Readiness Status Banner */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
              <button
                onClick={handleToggleReady}
                disabled={isTogglingReady}
                className={`py-3 px-6 rounded-xl font-semibold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2.5 shadow-lg cursor-pointer ${
                  playerAccount.isReady
                    ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/30'
                    : 'bg-gradient-to-r from-[#c9a227] to-[#e4be42] text-[#0a0a0f] hover:brightness-110'
                }`}
              >
                {isTogglingReady ? (
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : playerAccount.isReady ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>You Are Ready for Summit</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    <span>Confirm Personal Readiness</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Strategic National Metrics */}
          {currentTeam && (
            <div className="mt-8 pt-6 border-t border-[#1e2130] grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              {(Object.keys(currentTeam.stats) as (keyof typeof currentTeam.stats)[]).map((key) => {
                const val = currentTeam.stats[key];
                return (
                  <div key={key} className="bg-[#0b0c13] border border-[#1b1e2c] rounded-xl p-3 text-center">
                    <div className="text-[10px] uppercase font-mono text-[#636b80] truncate mb-1">
                      {STAT_LABELS[key] || key}
                    </div>
                    <div className="font-serif text-lg font-bold text-[#e1e4ed]">
                      {val}{STAT_UNITS[key]}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Prime Minister Delegation Invitation & Appointment Command Card */}
        {isPrimeMinister && (
          <section className="bg-gradient-to-br from-[#161828] to-[#10121d] border border-[#2d3148] rounded-2xl p-6 shadow-xl relative overflow-hidden">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-1.5 max-w-xl">
                <div className="flex items-center gap-2">
                  <Crown className="w-4 h-4 text-[#c9a227]" />
                  <h2 className="font-serif text-sm uppercase tracking-widest text-[#f3f4f6] font-semibold">
                    Prime Minister Delegation Command
                  </h2>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#c9a227]/10 text-[#c9a227] border border-[#c9a227]/20">
                    Founder Privileges
                  </span>
                </div>
                <p className="text-xs text-[#95a0bd] leading-relaxed">
                  As the founding Prime Minister of <strong>{playerAccount.teamName}</strong>, share your secure Nation Code with 3 teammates. When they join, appoint them to your ministerial cabinet portfolios below.
                </p>
              </div>

              {/* Nation Invite Code Box */}
              <div className="bg-[#0b0c14] border border-[#2c3047] p-3 rounded-xl flex items-center gap-3 w-full md:w-auto justify-between shadow-inner">
                <div>
                  <div className="text-[10px] uppercase font-mono text-[#747e98]">
                    Nation Invite Code
                  </div>
                  <div className="font-mono text-xl font-bold tracking-widest text-[#f3f4f6]">
                    {playerAccount.teamCode}
                  </div>
                </div>
                <button
                  type="button"
                  id="btn_copy_nation_code"
                  onClick={handleCopyCode}
                  className="px-3.5 py-2 rounded-lg bg-[#1c1f30] hover:bg-[#262b42] border border-[#323854] text-xs text-[#e1e5f0] flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  {copiedCode ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400 font-medium">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#c9a227]" />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Unassigned Teammates Waiting in Antechamber */}
            {unassignedTeammates.length > 0 && (
              <div className="mt-5 pt-4 border-t border-[#23273d]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#c9a227] mb-3">
                  <UserPlus className="w-4 h-4" />
                  <span>Delegates Waiting for Ministerial Appointment ({unassignedTeammates.length}):</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {unassignedTeammates.map((member) => (
                    <div 
                      key={member.id}
                      className="p-3 bg-[#0d0f17] border border-[#272b42] rounded-xl flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#f3f4f6] truncate">{member.name}</span>
                        <span className="w-2 h-2 rounded-full bg-emerald-400" title="Connected" />
                      </div>

                      {assigningRoleFor === member.id ? (
                        <div className="space-y-1.5">
                          <div className="text-[10px] text-[#717a94] font-mono">Select Portfolio:</div>
                          <div className="grid grid-cols-1 gap-1">
                            {CANONICAL_PORTFOLIOS.map((port) => (
                              <button
                                key={port.role}
                                onClick={() => handleAssignRole(member.id, port.role)}
                                className="px-2 py-1 bg-[#171a29] hover:bg-[#24283d] border border-[#2e324a] rounded text-[11px] text-[#e0e5f2] text-left truncate flex items-center gap-1.5 cursor-pointer"
                              >
                                <port.icon className="w-3 h-3 text-[#c9a227] shrink-0" />
                                <span>{port.label}</span>
                              </button>
                            ))}
                          </div>
                          <button
                            onClick={() => setAssigningRoleFor(null)}
                            className="text-[10px] text-[#7a839a] hover:underline mt-1"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setAssigningRoleFor(member.id)}
                            className="flex-1 py-1.5 px-2 bg-gradient-to-r from-[#c9a227] to-[#e4be42] text-[#0a0a0f] font-semibold text-xs rounded-lg hover:brightness-110 transition-all flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Briefcase className="w-3 h-3" />
                            <span>Appoint to Portfolio</span>
                          </button>
                          <button
                            onClick={() => handleRemoveMember(member.id)}
                            title="Remove from delegation"
                            className="p-1.5 bg-[#1f1619] hover:bg-[#331c22] border border-[#4d212a] rounded-lg text-[#ff8080] cursor-pointer"
                          >
                            <UserMinus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Two-Column Grid: Your Ministerial Portfolio & National Cabinet */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Your Ministerial Dossier (1 Col) */}
          <div className="lg:col-span-1 bg-[#10121b] border border-[#232637] rounded-2xl p-6 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Shield className="w-4 h-4 text-[#c9a227]" />
                <h2 className="font-serif text-sm uppercase tracking-widest text-[#d1d5db] font-semibold">
                  Your Ministerial Portfolio
                </h2>
              </div>

              <div className="p-4 rounded-xl bg-[#151724] border border-[#272b3f] mb-4 text-center">
                <div className="inline-flex p-3 rounded-xl bg-[#1f2235] text-[#c9a227] mb-2 border border-[#333852]">
                  <RoleIcon className="w-8 h-8" />
                </div>
                <div className="text-xs uppercase font-mono tracking-widest text-[#c9a227] font-semibold">
                  OFFICIAL APPOINTMENT
                </div>
                <div className="font-serif text-xl font-bold text-[#f3f4f6] mt-1">
                  {playerAccount.roleLabel}
                </div>
                <div className="text-xs text-[#8790a8] mt-1">
                  Delegate: <span className="text-[#f3f4f6] font-medium">{playerAccount.name}</span>
                </div>
              </div>

              <div className="space-y-3 text-xs text-[#8d96b0]">
                <div className="p-3 rounded-lg bg-[#0b0c13] border border-[#1b1e2c]">
                  <div className="text-[10px] uppercase tracking-wider text-[#636b80] font-mono mb-1">
                    Constitutional Mandate
                  </div>
                  <p className="leading-relaxed text-[#c1c8db]">
                    {ROLE_DESCRIPTIONS[playerAccount.role] || 'Guide the sovereign government through national and international crisis.'}
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#0b0c13] border border-[#1b1e2c]">
                  <div className="text-[10px] uppercase tracking-wider text-[#636b80] font-mono mb-1">
                    Strategic Action Points
                  </div>
                  <p className="leading-relaxed text-[#c1c8db]">
                    You hold 3 strategic Action Points per phase to enact domestic reforms, crisis mitigation responses, and research directives.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#1d202e] flex items-center justify-between text-xs font-mono">
              <span className="text-[#656d82]">Seat Authorization:</span>
              <span className="text-emerald-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                VERIFIED BY PROTOCOL
              </span>
            </div>
          </div>

          {/* National Cabinet Matrix (2 Cols) */}
          <div className="lg:col-span-2 bg-[#10121b] border border-[#232637] rounded-2xl p-6 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#c9a227]" />
                  <h2 className="font-serif text-sm uppercase tracking-widest text-[#d1d5db] font-semibold">
                    National Cabinet Members (4 Seats)
                  </h2>
                </div>
                <span className="text-xs font-mono px-2.5 py-1 rounded bg-[#181a27] text-[#97a0ba] border border-[#282b3d]">
                  {readyCount} of {occupiedCount || 4} Ready
                </span>
              </div>

              <p className="text-xs text-[#778096] mb-5">
                Every sovereign nation is governed by 4 ministerial portfolios. All decisions impact national reserves and crisis resilience.
              </p>

              {/* 4 Cabinet Seats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {lobbyCabinet.map((member) => {
                  const MemberIcon = ROLE_ICONS[member.role] || Crown;
                  return (
                    <div
                      key={member.role}
                      className={`p-4 rounded-xl border transition-all relative ${
                        member.isCurrentPlayer
                          ? 'bg-[#151827] border-[#c9a227]/50 shadow-md ring-1 ring-[#c9a227]/20'
                          : member.isOccupied
                          ? 'bg-[#0f111a] border-[#222537]'
                          : 'bg-[#0a0b12] border-[#181a26] opacity-70'
                      }`}
                    >
                      {/* Top Row: Role + Indicator */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2.5">
                          <div className={`p-2 rounded-lg ${member.isCurrentPlayer ? 'bg-[#c9a227]/10 text-[#c9a227]' : 'bg-[#181b29] text-[#8e97b3]'}`}>
                            <MemberIcon className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="text-xs font-serif font-bold text-[#e1e4ed]">
                              {member.roleLabel}
                            </div>
                            <div className="text-[10px] text-[#697288] font-mono">
                              {member.roleShortLabel}
                            </div>
                          </div>
                        </div>

                        {member.isCurrentPlayer && (
                          <span className="px-2 py-0.5 rounded-full bg-[#c9a227]/20 text-[#c9a227] text-[10px] font-mono font-semibold">
                            YOU
                          </span>
                        )}
                      </div>

                      {/* Delegate occupant name */}
                      <div className="mb-2">
                        {member.isOccupied ? (
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#f1f3f9] truncate">
                              {member.playerName}
                            </span>
                            {/* If PM and member is another person, allow removal */}
                            {isPrimeMinister && !member.isCurrentPlayer && member.playerId && (
                              <button
                                onClick={() => handleRemoveMember(member.playerId!)}
                                className="text-[10px] text-[#ff8080] hover:underline cursor-pointer ml-2"
                                title="Vacate seat"
                              >
                                Reassign
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="text-xs text-[#52596d] italic flex items-center justify-between">
                            <span>Vacant (Awaiting Delegate)</span>
                            {isPrimeMinister && (
                              <span className="text-[10px] text-[#c9a227] font-mono">
                                Use Code {playerAccount.teamCode}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Status row */}
                      <div className="flex items-center justify-between text-[11px] pt-2 border-t border-[#1a1c29]">
                        <span className="flex items-center gap-1 text-[#6f778f]">
                          <span className={`w-1.5 h-1.5 rounded-full ${member.isOnline ? 'bg-emerald-400' : 'bg-[#43485b]'}`} />
                          <span>{member.isOnline ? 'Connected' : 'Offline'}</span>
                        </span>

                        <span className={`font-mono text-[10px] px-2 py-0.5 rounded ${
                          member.isReady 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                            : 'bg-[#161824] text-[#6d758c]'
                        }`}>
                          {member.isReady ? 'READY' : 'NOT READY'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Launch Status Advice */}
            <div className="mt-6 pt-5 border-t border-[#1d202e] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-[#8089a0]">
                <Clock className="w-4 h-4 text-[#c9a227]" />
                <span>Waiting for Tournament Director to commence National Development & Sovereign Mobilization.</span>
              </div>

              <button
                onClick={() => navigateTo('CABINET')}
                className="px-4 py-2 bg-gradient-to-r from-[#c9a227] to-[#e4be42] text-[#0a0a0f] font-semibold text-xs rounded-lg hover:brightness-110 transition-all flex items-center gap-1.5 shadow-md shadow-[#c9a227]/10 cursor-pointer"
              >
                <span>{isMatchRunning ? 'Enter Sovereign Cabinet' : 'Open Ministerial Desk'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Global Delegation Overview across all Registered Nations */}
        <section className="bg-[#0e1018] border border-[#1e2130] rounded-2xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Globe2 className="w-4 h-4 text-[#c9a227]" />
              <h2 className="font-serif text-sm uppercase tracking-widest text-[#d1d5db] font-semibold">
                Sovereign Nations Assembly ({teams.length} Registered)
              </h2>
            </div>
            <span className="text-xs text-[#6e7790] font-mono">
              Total Nations: {teams.length} • Open Sovereign Registration
            </span>
          </div>

          {teams.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#6e7790] bg-[#0a0b12] rounded-xl border border-[#1a1c27]">
              No sovereign nations registered yet.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {teams.map((team) => {
                const teamFlag = team.emblem || '🏛️';
                const isUserTeam = team.id === playerAccount.teamId;
                const onlineCount = Object.values(team.players).filter(p => !!p).length;

                return (
                  <div
                    key={team.id}
                    className={`p-3 rounded-xl border transition-all ${
                      isUserTeam
                        ? 'bg-[#171a2a] border-[#c9a227]/40 ring-1 ring-[#c9a227]/20'
                        : 'bg-[#0a0b12] border-[#1a1c27]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xl">{teamFlag}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#161826] text-[#8e97b1]">
                        {team.code}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-[#e1e4ee] truncate">
                      {team.name}
                    </div>
                    <div className="text-[10px] text-[#6d758a] mt-1 flex items-center justify-between">
                      <span>{onlineCount}/4 Seats</span>
                      <span className={team.isReady ? 'text-emerald-400 font-medium' : 'text-[#62697d]'}>
                        {team.isReady ? 'Ready' : 'Assembling'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-[#1a1c27] py-4 px-6 text-center text-[11px] text-[#4d5366] font-mono">
        Sovereign Protocol • Dynamic Multiplayer Architecture 2026 • Port 3000 Active
      </footer>
    </div>
  );
};
