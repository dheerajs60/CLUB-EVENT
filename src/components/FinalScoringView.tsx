import React from 'react';
import { useGameStore } from '../store/gameStore.js';
import { 
  Trophy, 
  Crown, 
  TrendingUp, 
  Heart, 
  HeartHandshake, 
  Globe2, 
  Medal, 
  Sparkles 
} from 'lucide-react';

export const FinalScoringView: React.FC = () => {
  const { scores, awards, teams, gameState } = useGameStore();

  if (!scores || scores.length === 0) {
    return (
      <div className="p-8 text-center text-slate-400">
        Calculating sovereign scores...
      </div>
    );
  }

  const awardList = [
    {
      key: 'bestNation',
      title: 'Best Nation Award',
      subtitle: 'Grand Champion of Global Governance',
      icon: Trophy,
      data: awards?.bestNation,
      border: 'border-amber-500/80 bg-gradient-to-b from-amber-950/40 to-slate-900',
      badge: 'bg-amber-500 text-slate-950',
      iconColor: 'text-amber-400',
    },
    {
      key: 'economicPowerhouse',
      title: 'Economic Powerhouse',
      subtitle: 'Highest GDP & Fiscal Reserves',
      icon: TrendingUp,
      data: awards?.economicPowerhouse,
      border: 'border-emerald-500/80 bg-gradient-to-b from-emerald-950/40 to-slate-900',
      badge: 'bg-emerald-500 text-slate-950',
      iconColor: 'text-emerald-400',
    },
    {
      key: 'peoplesGovernment',
      title: "People's Government",
      subtitle: 'Supreme Citizen Happiness & Human Welfare',
      icon: Heart,
      data: awards?.peoplesGovernment,
      border: 'border-rose-500/80 bg-gradient-to-b from-rose-950/40 to-slate-900',
      badge: 'bg-rose-500 text-slate-950',
      iconColor: 'text-rose-400',
    },
    {
      key: 'bestDiplomat',
      title: 'Best Diplomat',
      subtitle: 'Most Trade Treaties & Humanitarian Aid',
      icon: HeartHandshake,
      data: awards?.bestDiplomat,
      border: 'border-cyan-500/80 bg-gradient-to-b from-cyan-950/40 to-slate-900',
      badge: 'bg-cyan-500 text-slate-950',
      iconColor: 'text-cyan-400',
    },
    {
      key: 'globalHero',
      title: 'Global Hero Award',
      subtitle: 'Largest Contribution to Threat Mitigation',
      icon: Globe2,
      data: awards?.globalHero,
      border: 'border-indigo-500/80 bg-gradient-to-b from-indigo-950/40 to-slate-900',
      badge: 'bg-indigo-500 text-slate-950',
      iconColor: 'text-indigo-400',
    },
    {
      key: 'bestPrimeMinister',
      title: 'Best Prime Minister',
      subtitle: 'Exemplary Cabinet Leadership',
      icon: Crown,
      data: awards?.bestPrimeMinister,
      border: 'border-purple-500/80 bg-gradient-to-b from-purple-950/40 to-slate-900',
      badge: 'bg-purple-500 text-slate-950',
      iconColor: 'text-purple-400',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="text-center space-y-2 py-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950 border border-amber-500/40 text-amber-300 text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          Final Summit Adjudication & Awards
        </div>
        <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          Global Governance Awards Ceremony
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
          Comprehensive deterministic evaluation weighted across economic, social, diplomatic, and existential mitigation outcomes.
        </p>
      </div>

      {/* 6 Prestigious Awards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {awardList.map(({ key, title, subtitle, icon: Icon, data, border, badge, iconColor }) => {
          if (!data) return null;
          return (
            <div
              key={key}
              className={`rounded-2xl border p-5 shadow-xl flex flex-col justify-between ${border}`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className={`p-2 rounded-xl bg-slate-950 ${iconColor}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${badge}`}>
                    Award Winner
                  </span>
                </div>

                <h3 className="text-base font-bold text-white leading-tight">
                  {title}
                </h3>
                <p className="text-[11px] text-slate-400 mb-4">{subtitle}</p>

                <div className="p-3 bg-slate-950/90 rounded-xl border border-slate-800/80 mb-3">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Conferred To:</span>
                  <div className="text-lg font-black text-white">
                    {data.teamName}
                  </div>
                  {'pmName' in data && (
                    <div className="text-xs font-semibold text-purple-300">
                      Prime Minister: {(data as any).pmName}
                    </div>
                  )}
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-normal">
                  {data.reason}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Weighted Composite Leaderboard Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Medal className="w-5 h-5 text-amber-400" />
              Comprehensive Weighted Score Matrix
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              GDP (20%) • Crisis Mgmt (20%) • Happiness (15%) • Infra (10%) • Econ Stability (10%) • Diplomacy (10%) • Zonal (5%) • Global (10%)
            </p>
          </div>

          <span className="text-xs text-slate-400 font-mono">
            {scores.length} Sovereign Delegations Ranked
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/60 font-mono">
                <th className="py-3 px-3">Rank</th>
                <th className="py-3 px-3">Nation</th>
                <th className="py-3 px-3 text-right text-cyan-300 font-bold">Total Score</th>
                <th className="py-3 px-3 text-right">GDP (20%)</th>
                <th className="py-3 px-3 text-right">Crisis (20%)</th>
                <th className="py-3 px-3 text-right">Happy (15%)</th>
                <th className="py-3 px-3 text-right">Infra (10%)</th>
                <th className="py-3 px-3 text-right">Stability (10%)</th>
                <th className="py-3 px-3 text-right">Diplo (10%)</th>
                <th className="py-3 px-3 text-right">Zonal (5%)</th>
                <th className="py-3 px-3 text-right">Global (10%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {scores.map((s, idx) => (
                <tr
                  key={s.teamId}
                  className={`transition-colors ${
                    idx === 0
                      ? 'bg-amber-950/20 font-bold'
                      : 'hover:bg-slate-800/40'
                  }`}
                >
                  <td className="py-3 px-3 font-black text-slate-300">
                    #{s.rank}
                  </td>
                  <td className="py-3 px-3 font-sans font-bold text-white flex items-center gap-1.5">
                    {idx === 0 && <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                    {s.teamName}
                  </td>
                  <td className="py-3 px-3 text-right text-base font-black text-cyan-400">
                    {s.totalScore}
                  </td>
                  <td className="py-3 px-3 text-right text-slate-300">{s.gdpScore}</td>
                  <td className="py-3 px-3 text-right text-slate-300">{s.crisisScore}</td>
                  <td className="py-3 px-3 text-right text-slate-300">{s.happinessScore}</td>
                  <td className="py-3 px-3 text-right text-slate-300">{s.infrastructureScore}</td>
                  <td className="py-3 px-3 text-right text-slate-300">{s.economicStabilityScore}</td>
                  <td className="py-3 px-3 text-right text-slate-300">{s.diplomacyScore}</td>
                  <td className="py-3 px-3 text-right text-slate-300">{s.zonalCooperationScore}</td>
                  <td className="py-3 px-3 text-right text-slate-300">{s.globalCooperationScore}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
