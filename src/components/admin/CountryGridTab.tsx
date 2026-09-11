import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore.js';
import { CountryOverviewData, CountryStats, STAT_LABELS, ROLE_LABELS, Role } from '../../types.js';
import { 
  Building2, 
  Crown, 
  Wheat, 
  Factory, 
  Stethoscope, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  Sliders, 
  ShieldAlert, 
  Users, 
  DollarSign, 
  Search, 
  KeyRound, 
  Eye 
} from 'lucide-react';
import {
  GameIconFood,
  GameIconEnergy,
  GameIconTechnology,
  GameIconHappiness,
} from '../icons/GameIcons.js';

interface CountryGridTabProps {
  onOpenOverrideModal: (teamId: string) => void;
  onOpenCrisisModal: (teamId: string) => void;
}

export const CountryGridTab: React.FC<CountryGridTabProps> = ({
  onOpenOverrideModal,
  onOpenCrisisModal,
}) => {
  const {
    teams,
    adminPlayerSlots,
    adminResolveCrisis,
    gmRegenerateCode,
    gmUpdatePassword,
  } = useGameStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedZone, setSelectedZone] = useState('ALL');
  const [selectedCountryDetail, setSelectedCountryDetail] = useState<CountryOverviewData | null>(null);

  const [showCreateTeamModal, setShowCreateTeamModal] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamZone, setNewTeamZone] = useState('zone_a');
  const [newTeamLoginId, setNewTeamLoginId] = useState('');
  const [newTeamPassword, setNewTeamPassword] = useState('');

  const [passwordModalTarget, setPasswordModalTarget] = useState<{name: string, loginId: string} | null>(null);
  const [passwordModalInput, setPasswordModalInput] = useState('');
  const { gmCreateTeam } = useGameStore();

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim() || !newTeamLoginId.trim() || !newTeamPassword.trim()) return;
    await gmCreateTeam(newTeamName.trim(), newTeamZone, newTeamLoginId.trim(), newTeamPassword.trim());
    setNewTeamName('');
    setNewTeamLoginId('');
    setNewTeamPassword('');
    setShowCreateTeamModal(false);
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordModalTarget || !passwordModalInput.trim()) return;
    const ok = await gmUpdatePassword(passwordModalTarget.loginId, passwordModalInput.trim());
    if (ok) {
      setPasswordModalTarget(null);
      setPasswordModalInput('');
    }
  };

  const filteredCountries = teams.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesZone = selectedZone === 'ALL' || c.zoneId === selectedZone;
    return matchesSearch && matchesZone;
  });

  const zones = [
    { id: 'ALL', name: 'All Sovereign Zones' },
    { id: 'zone_a', name: 'Zone Alpha' },
    { id: 'zone_b', name: 'Zone Beta' },
    { id: 'zone_c', name: 'Zone Gamma' },
  ];

  const getRoleIcon = (role: Role) => {
    switch (role) {
      case 'PRIME_MINISTER':
        return <Crown className="w-3.5 h-3.5 text-[#c9a227]" />;
      case 'FINANCE_MINISTER':
      case 'MINISTER_AGRI':
        return <GameIconFood className="w-3.5 h-3.5" />;
      case 'INFRASTRUCTURE_TRANSPORT_MINISTER':
      case 'MINISTER_INDUSTRY':
        return <GameIconEnergy className="w-3.5 h-3.5" />;
      case 'HEALTH_ENVIRONMENT_MINISTER':
      case 'MINISTER_TECH':
        return <GameIconTechnology className="w-3.5 h-3.5" />;
      default:
        return <Users className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters Bar */}
      <div className="bg-[#0e0f16] border border-[#222436] rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-[#8b93a6] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by country or access code..."
              className="w-full bg-[#13141f] border border-[#26283b] rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 placeholder-[#555a6d] focus:outline-none focus:border-[#c9a227]"
            />
          </div>

          <select
            value={selectedZone}
            onChange={(e) => setSelectedZone(e.target.value)}
            className="bg-[#13141f] border border-[#26283b] rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-[#c9a227]"
          >
            {zones.map((z) => (
              <option key={z.id} value={z.id}>
                {z.name}
              </option>
            ))}
          </select>
        </div>
        
        <button
          onClick={() => setShowCreateTeamModal(true)}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white text-xs font-bold font-mono tracking-wide flex items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.3)] whitespace-nowrap"
        >
          <Building2 className="w-4 h-4" />
          Create Sovereign Nation
        </button>

        <div className="text-xs font-mono text-[#8b93a6] flex items-center gap-2">
          <span>Showing <strong className="text-slate-200">{filteredCountries.length}</strong> of {teams.length} registered sovereign nations</span>
          <span className="text-[#26283b]">|</span>
          <span className="text-emerald-400 font-bold">
            {teams.filter(c => c.isReady).length} Ready
          </span>
        </div>
      </div>

      {/* Countries Grid or Empty State */}
      {filteredCountries.length === 0 ? (
        <div className="p-12 text-center bg-[#0e0f16] border border-[#222436] rounded-2xl">
          <Building2 className="w-12 h-12 text-[#c9a227]/40 mx-auto mb-3" />
          <h3 className="font-serif-heading text-base font-bold text-slate-200 mb-1">
            No Sovereign Nations Registered Yet
          </h3>
          <p className="text-xs text-[#8b93a6] max-w-md mx-auto">
            Delegations will assemble dynamically here as Prime Ministers found and register their nations via the Sovereign Gateway (unlimited sovereign registration).
          </p>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredCountries.map((c) => {
          const crisis = c.activeCrisis ? { ...c.activeCrisis, countryId: c.id } : null;
          const slots = adminPlayerSlots.filter(s => s.countryId === c.id);

          return (
            <div
              key={c.id}
              className={`bg-[#0f1017] border rounded-2xl p-5 shadow-lg flex flex-col justify-between transition-all ${
                crisis
                  ? 'border-rose-500/50 shadow-[0_0_15px_rgba(244,63,94,0.1)]'
                  : c.isReady
                  ? 'border-[#26283b] hover:border-[#c9a227]/60'
                  : 'border-[#26283b] opacity-90'
              }`}
            >
              {/* Header: Name, Zone, Code & Ready Status */}
              <div>
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#1b1d2c]">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-base font-bold font-serif-heading text-slate-100">
                        {c.name}
                      </h4>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#1b190f] text-[#d4af37] border border-[#c9a227]/30">
                        Code: {c.code} • PM Role: PRIME_MINISTER
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-[#8b93a6]">
                      {c.zoneName}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      c.isReady 
                        ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-400' 
                        : 'bg-amber-950/60 border border-amber-500/40 text-amber-400'
                    }`}>
                      {c.isReady ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      {c.isReady ? 'READY' : 'PREPARING'}
                    </span>
                  </div>
                </div>

                {/* Active Crisis Alert Banner */}
                {crisis && (
                  <div className="mt-3 p-2.5 rounded-xl bg-rose-950/40 border border-rose-500/30 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                      <div>
                        <div className="font-bold text-rose-300 leading-tight">{crisis.title}</div>
                        <div className="text-[10px] text-rose-400/80 font-mono">
                          {crisis.mitigationRate}% mitigated
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => adminResolveCrisis(c.id)}
                      className="px-2 py-1 rounded bg-rose-900/60 hover:bg-rose-900 text-rose-200 text-[10px] font-mono font-bold"
                    >
                      Resolve
                    </button>
                  </div>
                )}

                {/* 4-Minister Seat Occupancy Matrix */}
                <div className="mt-3 space-y-1.5">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#6f768b]">
                    Cabinet Roster ({c.occupiedSlotsCount}/4 Ministers)
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {slots.map((s) => (
                      <div
                        key={s.role}
                        className={`p-1.5 rounded-lg border text-[11px] flex items-center gap-1.5 ${
                          s.isOccupied
                            ? 'bg-[#141622] border-[#2a2d42] text-slate-200'
                            : 'bg-[#10111a] border-[#1b1d2a] text-[#555a6d]'
                        }`}
                      >
                        {getRoleIcon(s.role)}
                        <div className="min-w-0 flex-1">
                          <div className="font-bold truncate text-[10px] leading-tight">
                            {ROLE_LABELS[s.role]?.replace('Minister of ', '') || s.role}
                          </div>
                          <div className="text-[10px] font-mono truncate text-[#8b93a6]">
                            {s.playerName || 'Empty Seat'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Vital Statistics Bars */}
                <div className="mt-4 pt-3 border-t border-[#1b1d2c] space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#8b93a6]">
                    <span>Treasury: <strong className="text-slate-100">${c.stats.treasury}B</strong></span>
                    <span>GDP: <strong className="text-slate-100">${c.stats.gdp}B</strong></span>
                    <span>Pop: <strong className="text-slate-100">{c.stats.population}M</strong></span>
                  </div>

                  <div className="grid grid-cols-4 gap-2 pt-1 text-[10px] font-mono">
                    <div className="bg-[#13141f] p-1.5 rounded-lg border border-[#222436] text-center flex flex-col items-center">
                      <GameIconFood className="w-3.5 h-3.5 mb-0.5" />
                      <div className="text-[#8b93a6]">Food</div>
                      <div className="font-bold text-emerald-400">{c.stats.food}%</div>
                    </div>
                    <div className="bg-[#13141f] p-1.5 rounded-lg border border-[#222436] text-center flex flex-col items-center">
                      <GameIconEnergy className="w-3.5 h-3.5 mb-0.5" />
                      <div className="text-[#8b93a6]">Energy</div>
                      <div className="font-bold text-amber-400">{c.stats.energy}%</div>
                    </div>
                    <div className="bg-[#13141f] p-1.5 rounded-lg border border-[#222436] text-center flex flex-col items-center">
                      <GameIconTechnology className="w-3.5 h-3.5 mb-0.5" />
                      <div className="text-[#8b93a6]">Tech</div>
                      <div className="font-bold text-cyan-400">{c.stats.technology}%</div>
                    </div>
                    <div className="bg-[#13141f] p-1.5 rounded-lg border border-[#222436] text-center flex flex-col items-center">
                      <GameIconHappiness className="w-3.5 h-3.5 mb-0.5" />
                      <div className="text-[#8b93a6]">Happiness</div>
                      <div className="font-bold text-indigo-400">{c.stats.happiness}%</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="mt-4 pt-3 border-t border-[#1b1d2c] flex items-center justify-between gap-2">
                <button
                  onClick={() => onOpenOverrideModal(c.id)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#161722] hover:bg-[#202230] border border-[#2b2e42] text-slate-200 text-xs font-mono flex items-center gap-1.5"
                >
                  <Sliders className="w-3.5 h-3.5 text-[#c9a227]" />
                  Override Stats
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      const pm = Object.values(c.players).find(p => p?.role === 'PRIME_MINISTER');
                      setPasswordModalTarget({ name: c.name, loginId: pm?.name || c.name });
                    }}
                    title="Change PM Password"
                    className="p-1.5 rounded-lg bg-[#161722] hover:bg-[#202230] border border-[#2b2e42] text-[#8b93a6] hover:text-slate-200"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onOpenCrisisModal(c.id)}
                    className="px-2.5 py-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/40 text-rose-300 text-xs font-mono font-bold flex items-center gap-1"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Crisis
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      )}

      {/* CREATE NATION MODAL */}
      {showCreateTeamModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f1017] border border-[#c9a227]/50 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#222436]">
              <h3 className="text-base font-bold font-serif-heading text-slate-100 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#c9a227]" />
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
                  className="w-full bg-[#161722] border border-[#2e3146] rounded-lg p-2.5 text-xs text-slate-100 focus:border-[#c9a227] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                  Global Zone
                </label>
                <select
                  value={newTeamZone}
                  onChange={(e) => setNewTeamZone(e.target.value)}
                  className="w-full bg-[#161722] border border-[#2e3146] rounded-lg p-2.5 text-xs text-slate-100 focus:border-[#c9a227] focus:outline-none"
                >
                  <option value="zone_a">Zone A (Americas)</option>
                  <option value="zone_b">Zone B (EMEA)</option>
                  <option value="zone_c">Zone C (APAC)</option>
                </select>
              </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#8b93a6] block mb-1">PM Login ID</label>
                  <input
                    type="text"
                    value={newTeamLoginId}
                    onChange={(e) => setNewTeamLoginId(e.target.value)}
                    placeholder="E.g. Genovia_Prime"
                    className="w-full bg-[#13141f] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
                    required
                  />
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#8b93a6] block mb-1">PM Password</label>
                  <input
                    type="text"
                    value={newTeamPassword}
                    onChange={(e) => setNewTeamPassword(e.target.value)}
                    placeholder="Enter secure password"
                    className="w-full bg-[#13141f] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
                    required
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateTeamModal(false)}
                    className="flex-1 py-2 rounded-lg bg-[#1a1c28] hover:bg-[#202230] text-[#8b93a6] text-xs font-bold font-mono tracking-wide transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white text-xs font-bold font-mono tracking-wide shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all"
                  >
                    Establish Nation
                  </button>
                </div>
              </form>
          </div>
        </div>
      )}

      {/* EDIT PASSWORD MODAL */}
      {passwordModalTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f1017] border border-[#c9a227]/50 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#222436]">
              <h3 className="text-base font-bold font-serif-heading text-slate-100 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#c9a227]" />
                Update Password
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
                Updating Prime Minister credential for <span className="text-slate-200 font-bold">{passwordModalTarget.name}</span>.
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
