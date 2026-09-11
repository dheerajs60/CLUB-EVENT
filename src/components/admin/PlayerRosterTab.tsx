import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore.js';
import { PlayerSlotOverview, Role, ROLE_LABELS } from '../../types.js';
import { 
  Users, 
  Crown, 
  Wheat, 
  Factory, 
  Stethoscope, 
  Search, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  Wifi, 
  WifiOff, 
  Clock,
  UserCheck,
  UserX,
  Shield,
  Layers,
  KeyRound
} from 'lucide-react';
import {
  GameIconFood,
  GameIconEnergy,
  GameIconTechnology,
} from '../icons/GameIcons.js';

export const PlayerRosterTab: React.FC = () => {
  const {
    teams,
    ministerRequests,
    approveMinister,
    gmUpdatePassword,
  } = useGameStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountryFilter, setSelectedCountryFilter] = useState('ALL');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<'ALL' | 'OCCUPIED' | 'VACANT'>('ALL');

  const [passwordModalTarget, setPasswordModalTarget] = useState<{name: string, loginId: string} | null>(null);
  const [passwordModalInput, setPasswordModalInput] = useState('');

  // Compute active slots dynamically
  const activePlayerSlots = teams.flatMap(team => {
    return ['PRIME_MINISTER', 'FINANCE_MINISTER', 'HEALTH_ENVIRONMENT_MINISTER', 'INFRASTRUCTURE_TRANSPORT_MINISTER'].map(role => {
      const player = team.players && team.players[role];
      return {
        countryId: team.id,
        countryName: team.name,
        countryCode: team.code,
        role: role as Role,
        isOccupied: !!player,
        playerName: player ? player.name : null,
        loginId: player ? player.emailOrUsername || player.name : null,
        isOnline: player ? player.isOnline : false,
      };
    });
  });

  const occupiedCount = activePlayerSlots.filter((s) => s.isOccupied).length;
  const totalSlots = teams.length * 4;
  const occupancyPct = totalSlots > 0 ? Math.round((occupiedCount / totalSlots) * 100) : 0;

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordModalTarget || !passwordModalInput.trim()) return;
    const ok = await gmUpdatePassword(passwordModalTarget.loginId, passwordModalInput.trim());
    if (ok) {
      setPasswordModalTarget(null);
      setPasswordModalInput('');
    }
  };

  const filteredSlots = activePlayerSlots.filter((slot) => {
    const matchesSearch = !searchQuery || 
      (slot.playerName && slot.playerName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      slot.countryName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCountry = selectedCountryFilter === 'ALL' || slot.countryId === selectedCountryFilter;
    const matchesRole = selectedRoleFilter === 'ALL' || slot.role === selectedRoleFilter;
    const matchesStatus = 
      selectedStatusFilter === 'ALL' ||
      (selectedStatusFilter === 'OCCUPIED' && slot.isOccupied) ||
      (selectedStatusFilter === 'VACANT' && !slot.isOccupied);

    return matchesSearch && matchesCountry && matchesRole && matchesStatus;
  });

  const getRoleIcon = (role: Role) => {
    switch (role) {
      case 'PRIME_MINISTER':
        return <Crown className="w-4 h-4 text-[#c9a227]" />;
      case 'FINANCE_MINISTER':
      case 'MINISTER_AGRI':
        return <GameIconFood className="w-4 h-4" />;
      case 'INFRASTRUCTURE_TRANSPORT_MINISTER':
      case 'MINISTER_INDUSTRY':
        return <GameIconEnergy className="w-4 h-4" />;
      case 'HEALTH_ENVIRONMENT_MINISTER':
      case 'MINISTER_TECH':
        return <GameIconTechnology className="w-4 h-4" />;
      default:
        return <Users className="w-4 h-4 text-slate-400" />;
    }
  };

  const pendingMinisters = ministerRequests.filter(r => r.status === 'PENDING');

  return (
    <div className="space-y-6">
      {/* 1. TOP SUMMARY & PENDING APPROVALS BAR */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#0e0f16] border border-[#222436] rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-mono text-[#8b93a6] uppercase tracking-wider">Total Slots</div>
            <div className="text-2xl font-bold font-mono text-slate-100">{totalSlots} Seats</div>
            <div className="text-[11px] text-[#8b93a6]">{teams.length} Nations × 4 Ministries</div>
          </div>
          <Layers className="w-8 h-8 text-[#c9a227] opacity-80" />
        </div>

        <div className="bg-[#0e0f16] border border-[#222436] rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-mono text-[#8b93a6] uppercase tracking-wider">Occupied Roster</div>
            <div className="text-2xl font-bold font-mono text-emerald-400">{occupiedCount} Delegates</div>
            <div className="text-[11px] text-[#8b93a6]">{occupancyPct}% Tournament Fill</div>
          </div>
          <Users className="w-8 h-8 text-emerald-400 opacity-80" />
        </div>

        <div className="bg-[#0e0f16] border border-[#222436] rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-mono text-[#8b93a6] uppercase tracking-wider">Vacant Seats</div>
            <div className="text-2xl font-bold font-mono text-amber-400">{totalSlots - occupiedCount} Open</div>
            <div className="text-[11px] text-[#8b93a6]">Available via Team Code</div>
          </div>
          <UserX className="w-8 h-8 text-amber-400 opacity-80" />
        </div>

        <div className="bg-[#0e0f16] border border-[#222436] rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-mono text-[#8b93a6] uppercase tracking-wider">Pending PM Decrees</div>
            <div className="text-2xl font-bold font-mono text-[#d4af37]">{pendingMinisters.length} Pending</div>
            <div className="text-[11px] text-[#8b93a6]">Cabinet Ratification Queue</div>
          </div>
          <UserCheck className="w-8 h-8 text-[#d4af37] opacity-80" />
        </div>
      </div>

      {/* 2. PENDING MINISTERIAL APPROVALS DRAWER (IF ANY) */}
      {pendingMinisters.length > 0 && (
        <div className="bg-[#141209] border border-[#c9a227]/40 rounded-2xl p-5 shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#c9a227]" />
              <h4 className="text-sm font-bold font-serif-heading text-slate-100 uppercase tracking-wider">
                Unilateral Admin Cabinet Approvals ({pendingMinisters.length} Pending)
              </h4>
            </div>
            <span className="text-xs text-[#8b93a6]">
              Adjudicator override to immediately seat delegates without waiting for Prime Minister click
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {pendingMinisters.map((req) => (
              <div 
                key={req.id}
                className="bg-[#1a180f] border border-[#c9a227]/30 rounded-xl p-3 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-100">{req.playerName}</div>
                  <div className="text-[11px] text-[#c9a227] font-semibold">{req.teamName}</div>
                  <div className="text-[10px] font-mono text-[#8b93a6]">
                    {ROLE_LABELS[req.role]}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => approveMinister(req.id, 'APPROVE')}
                    className="px-2.5 py-1 rounded bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-300 font-mono font-bold text-[11px]"
                  >
                    Seat
                  </button>
                  <button
                    onClick={() => approveMinister(req.id, 'REJECT')}
                    className="px-2 py-1 rounded bg-rose-950/80 hover:bg-rose-900 border border-rose-500/50 text-rose-300 font-mono font-bold text-[11px]"
                  >
                    Deny
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MINISTERIAL ROLES LEGEND */}
      <div className="bg-[#0e0f16] border border-[#222436] rounded-2xl p-4">
        <h4 className="text-xs font-bold font-serif-heading text-slate-100 uppercase tracking-wider mb-3">Ministerial Matrix Definitions</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex gap-2 text-xs">
            <Crown className="w-4 h-4 text-[#c9a227] shrink-0" />
            <div>
              <div className="font-bold text-[#d4af37]">Prime Minister</div>
              <div className="text-[#8b93a6] text-[10px] leading-tight mt-0.5">Authorizes all treaties, embargoes, and sets national tax rates. Ultimate veto power.</div>
            </div>
          </div>
          <div className="flex gap-2 text-xs">
            <GameIconEnergy className="w-4 h-4 shrink-0 text-amber-400" />
            <div>
              <div className="font-bold text-amber-400">Minister of Industry & Energy</div>
              <div className="text-[#8b93a6] text-[10px] leading-tight mt-0.5">Controls heavy industry, energy grids, and resource extraction facilities.</div>
            </div>
          </div>
          <div className="flex gap-2 text-xs">
            <GameIconFood className="w-4 h-4 shrink-0 text-emerald-400" />
            <div>
              <div className="font-bold text-emerald-400">Minister of Agriculture</div>
              <div className="text-[#8b93a6] text-[10px] leading-tight mt-0.5">Secures food supply lines and manages organic/raw material reserves.</div>
            </div>
          </div>
          <div className="flex gap-2 text-xs">
            <GameIconTechnology className="w-4 h-4 shrink-0 text-cyan-400" />
            <div>
              <div className="font-bold text-cyan-400">Minister of Tech & Welfare</div>
              <div className="text-[#8b93a6] text-[10px] leading-tight mt-0.5">Directs R&D, healthcare resilience, and public satisfaction (happiness).</div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. SEARCH & FILTERS BAR */}
      <div className="bg-[#0e0f16] border border-[#222436] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-64">
            <Search className="w-4 h-4 text-[#8b93a6] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by delegate or country..."
              className="w-full bg-[#13141f] border border-[#26283b] rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 placeholder-[#555a6d] focus:outline-none focus:border-[#c9a227]"
            />
          </div>

          <select
            value={selectedCountryFilter}
            onChange={(e) => setSelectedCountryFilter(e.target.value)}
            className="bg-[#13141f] border border-[#26283b] rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-[#c9a227]"
          >
            <option value="ALL">All Nations ({teams.length})</option>
            {teams.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={selectedRoleFilter}
            onChange={(e) => setSelectedRoleFilter(e.target.value)}
            className="bg-[#13141f] border border-[#26283b] rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-[#c9a227]"
          >
            <option value="ALL">All Portfolios (4)</option>
            <option value="PRIME_MINISTER">Prime Minister</option>
            <option value="MINISTER_AGRI">Agriculture & Resources</option>
            <option value="MINISTER_INDUSTRY">Industry & Energy</option>
            <option value="MINISTER_TECH">Tech & Welfare</option>
          </select>

          <select
            value={selectedStatusFilter}
            onChange={(e) => setSelectedStatusFilter(e.target.value as any)}
            className="bg-[#13141f] border border-[#26283b] rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-[#c9a227]"
          >
            <option value="ALL">All Seat Status</option>
            <option value="OCCUPIED">Occupied Only</option>
            <option value="VACANT">Vacant Only</option>
          </select>
        </div>

        <div className="text-xs font-mono text-[#8b93a6]">
          Filtered: <strong className="text-slate-200">{filteredSlots.length}</strong> / {totalSlots} seats
        </div>
      </div>

      {/* 4. DYNAMIC PLAYER SLOT MATRIX TABLE */}
      <div className="bg-[#0e0f16] border border-[#222436] rounded-2xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#222436] bg-[#12131d] text-[11px] font-mono uppercase tracking-wider text-[#8b93a6]">
                <th className="py-3 px-4">Seat #</th>
                <th className="py-3 px-4">Sovereign Nation</th>
                <th className="py-3 px-4">Ministerial Role</th>
                <th className="py-3 px-4">Delegate Name</th>
                <th className="py-3 px-4">Connection</th>
                <th className="py-3 px-4">Joined Timestamp</th>
                <th className="py-3 px-4 text-right">Seat Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1c1e2d]">
              {filteredSlots.map((slot, index) => (
                <tr 
                  key={`${slot.countryId}_${slot.role}`}
                  className={`hover:bg-[#131420] transition-colors ${
                    slot.isOccupied ? 'text-slate-200' : 'text-[#555a6d]'
                  }`}
                >
                  <td className="py-3 px-4 font-mono text-[#6f768b]">
                    #{String(index + 1).padStart(2, '0')}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-100">{slot.countryName}</div>
                    <div className="text-[10px] font-mono text-[#8b93a6]">CODE: {slot.countryCode}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      {getRoleIcon(slot.role)}
                      <span className="font-medium text-slate-200">
                        {ROLE_LABELS[slot.role]}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    {slot.isOccupied ? (
                      <div className="flex items-center gap-2">
                        <div className="font-bold text-slate-100">{slot.playerName}</div>
                        <button
                          onClick={() => setPasswordModalTarget({ name: ROLE_LABELS[slot.role], loginId: slot.playerName || '' })}
                          title="Change Minister Password"
                          className="p-1.5 rounded bg-[#161722] hover:bg-[#202230] border border-[#2b2e42] text-[#8b93a6] hover:text-[#c9a227]"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-[#555a6d] font-mono italic">Awaiting Delegate</span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px]">
                    {slot.isOccupied ? (
                      <span className={`inline-flex items-center gap-1.5 ${
                        slot.connectionStatus === 'ONLINE' ? 'text-emerald-400' : 'text-amber-400'
                      }`}>
                        <Wifi className="w-3.5 h-3.5" />
                        {slot.connectionStatus} ({slot.pingMs || 18}ms)
                      </span>
                    ) : (
                      <span className="text-[#44485b] flex items-center gap-1">
                        <WifiOff className="w-3.5 h-3.5" /> Offline
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-[#8b93a6]">
                    {slot.joinedAt ? (
                      new Date(slot.joinedAt).toLocaleTimeString()
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {slot.isOccupied ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950/60 border border-emerald-500/40 text-emerald-400">
                        <CheckCircle2 className="w-3 h-3" /> OCCUPIED
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#161722] border border-[#282a3c] text-[#71778c]">
                        <XCircle className="w-3 h-3" /> VACANT
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* EDIT PASSWORD MODAL */}
      {passwordModalTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f1017] border border-[#c9a227]/50 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#222436]">
              <h3 className="text-base font-bold font-serif-heading text-slate-100 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#c9a227]" />
                Update Minister Password
              </h3>
              <button 
                onClick={() => setPasswordModalTarget(null)}
                className="text-[#8b93a6] hover:text-slate-100 text-lg font-mono"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div className="text-xs text-[#8b93a6] mb-2">
                Updating credentials for <span className="text-slate-200 font-bold">{passwordModalTarget.name}</span> ({passwordModalTarget.loginId}).
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#8b93a6] block mb-1">New Password</label>
                <input
                  type="text"
                  value={passwordModalInput}
                  onChange={(e) => setPasswordModalInput(e.target.value)}
                  placeholder="Enter new secure password"
                  className="w-full bg-[#13141f] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
                  required
                />
              </div>

              <div className="flex gap-3 pt-2 border-t border-[#222436]">
                <button
                  type="button"
                  onClick={() => setPasswordModalTarget(null)}
                  className="flex-1 py-2 rounded-lg bg-[#1a1c28] hover:bg-[#202230] text-[#8b93a6] text-xs font-bold font-mono tracking-wide transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-lg bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white text-xs font-bold font-mono tracking-wide shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-all"
                >
                  Save Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
