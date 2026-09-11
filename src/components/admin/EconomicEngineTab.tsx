import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore.js';
import { CountryStats, STAT_LABELS } from '../../types.js';
import { 
  DollarSign, 
  Flame, 
  ArrowLeftRight, 
  CheckCircle2, 
  XCircle, 
  Sliders, 
  ShieldCheck, 
  Globe, 
  Coins, 
  TrendingUp,
  Building2
} from 'lucide-react';

export const EconomicEngineTab: React.FC = () => {
  const {
    teams,
    trades,
    gameState,
    gmSetThreat,
    gmAdjudicateTrade,
    gmOverrideStats,
  } = useGameStore();

  const [threatInput, setThreatInput] = useState(gameState?.threatMeter ?? 75);
  const [selectedCountryId, setSelectedCountryId] = useState(teams[0]?.id || '');
  const [selectedStat, setSelectedStat] = useState<keyof CountryStats>('treasury');
  const [statValue, setStatValue] = useState(150);

  const handleSetThreat = async (e: React.FormEvent) => {
    e.preventDefault();
    await gmSetThreat(Number(threatInput));
  };

  const handleOverrideStat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCountryId) return;
    await gmOverrideStats(selectedCountryId, { [selectedStat]: Number(statValue) });
  };

  const selectedCountry = teams.find(c => c.id === selectedCountryId);

  const pendingTrades = trades.filter(t => t.status === 'PENDING');
  const resolvedTrades = trades.filter(t => t.status !== 'PENDING');

  return (
    <div className="space-y-6">
      {/* 1. TOP ECONOMIC & THREAT CONTROLLERS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Global Threat Meter Adjudicator */}
        <div className="bg-[#0e0f16] border border-[#222436] rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#1b1d2c]">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-rose-400" />
              <h3 className="text-sm font-bold font-serif-heading text-slate-100 uppercase tracking-wider">
                Planetary Threat Gauge & Override
              </h3>
            </div>
            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
              (gameState?.threatMeter ?? 75) >= 80 
                ? 'bg-rose-950/60 text-rose-400 border border-rose-500/40' 
                : 'bg-amber-950/60 text-amber-400 border border-amber-500/40'
            }`}>
              CURRENT: {gameState?.threatMeter ?? 75}%
            </span>
          </div>

          <form onSubmit={handleSetThreat} className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-mono text-[#8b93a6] mb-1">
                <span>Threat Gauge Intensity</span>
                <span className="text-slate-100 font-bold">{threatInput}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={threatInput}
                onChange={(e) => setThreatInput(Number(e.target.value))}
                className="w-full h-2 bg-[#1b1d2c] rounded-lg appearance-none cursor-pointer accent-[#c9a227]"
              />
              <div className="flex justify-between text-[10px] font-mono text-[#555a6d] mt-1">
                <span>0% Tranquil</span>
                <span>50% Elevated</span>
                <span>80% World Threat</span>
                <span>100% Collapse</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setThreatInput(30)}
                className="px-2.5 py-1 rounded bg-[#161722] hover:bg-[#202230] border border-[#2b2e42] text-[11px] font-mono text-slate-300"
              >
                Stable (30%)
              </button>
              <button
                type="button"
                onClick={() => setThreatInput(65)}
                className="px-2.5 py-1 rounded bg-[#161722] hover:bg-[#202230] border border-[#2b2e42] text-[11px] font-mono text-slate-300"
              >
                Elevated (65%)
              </button>
              <button
                type="button"
                onClick={() => setThreatInput(85)}
                className="px-2.5 py-1 rounded bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/40 text-[11px] font-mono text-rose-300"
              >
                Crisis (85%)
              </button>
              <button
                type="submit"
                className="ml-auto px-4 py-1.5 rounded-lg bg-[#1f1b0a] hover:bg-[#2c260c] border border-[#c9a227] text-[#d4af37] text-xs font-mono font-bold"
              >
                Commit Threat Gauge
              </button>
            </div>
          </form>
        </div>

        {/* Unilateral Stat Calibration */}
        <div className="bg-[#0e0f16] border border-[#222436] rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#1b1d2c]">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#c9a227]" />
              <h3 className="text-sm font-bold font-serif-heading text-slate-100 uppercase tracking-wider">
                Direct National Metric Override
              </h3>
            </div>
            <span className="text-xs font-mono text-[#8b93a6]">
              Real-time authoritative write
            </span>
          </div>

          <form onSubmit={handleOverrideStat} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                  Sovereign Nation
                </label>
                <select
                  value={selectedCountryId}
                  onChange={(e) => setSelectedCountryId(e.target.value)}
                  className="w-full bg-[#13141f] border border-[#26283b] rounded-xl p-2.5 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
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
                  Target Vital Statistic
                </label>
                <select
                  value={selectedStat}
                  onChange={(e) => {
                    const key = e.target.value as keyof CountryStats;
                    setSelectedStat(key);
                    if (selectedCountry) {
                      setStatValue(selectedCountry.stats[key]);
                    }
                  }}
                  className="w-full bg-[#13141f] border border-[#26283b] rounded-xl p-2.5 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
                >
                  {Object.entries(STAT_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono text-[#8b93a6] mb-1">
                <span>Value: {STAT_LABELS[selectedStat]}</span>
                <span className="text-slate-100 font-bold font-mono">{statValue}</span>
              </div>
              <input
                type="number"
                value={statValue}
                onChange={(e) => setStatValue(Number(e.target.value))}
                className="w-full bg-[#13141f] border border-[#26283b] rounded-xl p-2.5 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 rounded-xl bg-[#1f1b0a] hover:bg-[#2c260c] border border-[#c9a227] text-[#d4af37] text-xs font-mono font-bold flex items-center justify-center gap-1.5 mt-2"
            >
              <Sliders className="w-4 h-4" /> Save Metric Calibration
            </button>
          </form>
        </div>
      </div>

      {/* 2. BILATERAL TRADE ADJUDICATION QUEUE */}
      <div className="bg-[#0e0f16] border border-[#222436] rounded-2xl p-5 shadow-lg space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#1b1d2c]">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-[#c9a227]" />
            <h3 className="text-sm font-bold font-serif-heading text-slate-100 uppercase tracking-wider">
              Bilateral Trade Adjudication & Foreign Aid ({trades.length})
            </h3>
          </div>
          <span className="text-xs font-mono text-[#8b93a6]">
            {pendingTrades.length} Pending Adjudication
          </span>
        </div>

        {trades.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#8b93a6] font-mono border border-dashed border-[#222436] rounded-xl">
            No bilateral trade proposals currently filed between sovereign delegations.
          </div>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {trades.map((t) => (
              <div
                key={t.id}
                className={`p-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                  t.status === 'PENDING'
                    ? 'bg-[#151622] border-[#c9a227]/40 shadow-sm'
                    : 'bg-[#11121c] border-[#222436] opacity-80'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-100">{t.fromTeamName}</span>
                    <ArrowLeftRight className="w-3.5 h-3.5 text-[#c9a227]" />
                    <span className="font-bold text-slate-100">{t.toTeamName}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      t.status === 'ACCEPTED' ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/40' :
                      t.status === 'VETOED' || t.status === 'DECLINED' || t.status === 'CANCELLED' ? 'bg-rose-950/60 text-rose-400 border border-rose-500/40' :
                      'bg-amber-950/60 text-amber-400 border border-amber-500/40'
                    }`}>
                      {t.status}
                    </span>
                  </div>

                  <div className="text-xs text-[#8b93a6] flex flex-wrap gap-4 pt-1 font-mono">
                    <div>
                      Offered: <strong className="text-emerald-400">
                        {Object.entries(t.offered).map(([k, v]) => `${v} ${k}`).join(', ') || 'Aid'}
                      </strong>
                    </div>
                    <div>
                      Requested: <strong className="text-amber-400">
                        {Object.entries(t.requested).map(([k, v]) => `${v} ${k}`).join(', ') || 'None'}
                      </strong>
                    </div>
                  </div>
                </div>

                {t.status === 'PENDING' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => gmAdjudicateTrade(t.id, 'APPROVE')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-300 font-mono font-bold text-xs flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Force Approve
                    </button>
                    <button
                      onClick={() => gmAdjudicateTrade(t.id, 'VETO')}
                      className="px-3 py-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-500/50 text-rose-300 font-mono font-bold text-xs flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Veto
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
