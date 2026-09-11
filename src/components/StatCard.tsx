import React from 'react';
import { CountryStats, STAT_LABELS, STAT_UNITS } from '../types.js';
import {
  GameIconTreasury,
  GameIconGdp,
  GameIconPopulation,
  GameIconFood,
  GameIconEnergy,
  GameIconTechnology,
  GameIconInfrastructure,
  GameIconHappiness,
  GameIconEmployment,
  GameIconInflation,
  GameIconTaxRate,
} from './icons/GameIcons.js';

interface StatCardProps {
  statKey: keyof CountryStats;
  value: number;
  initialValue?: number;
  highlight?: boolean;
}

const STAT_GAME_ICONS: Partial<Record<keyof CountryStats, React.FC<{ className?: string }>>> = {
  treasury: GameIconTreasury,
  gdp: GameIconGdp,
  population: GameIconPopulation,
  food: GameIconFood,
  energy: GameIconEnergy,
  technology: GameIconTechnology,
  infrastructure: GameIconInfrastructure,
  happiness: GameIconHappiness,
  employment: GameIconEmployment,
  inflation: GameIconInflation,
  foodSecurity: GameIconFood,
  energyGrid: GameIconEnergy,
  taxRate: GameIconTaxRate,
};

const STAT_COLORS: Partial<Record<keyof CountryStats, { bg: string; text: string; bar: string }>> = {
  treasury: { bg: 'bg-amber-950/40 border-amber-800/40', text: 'text-amber-400', bar: 'bg-amber-500' },
  gdp: { bg: 'bg-emerald-950/40 border-emerald-800/40', text: 'text-emerald-400', bar: 'bg-emerald-500' },
  population: { bg: 'bg-blue-950/40 border-blue-800/40', text: 'text-blue-400', bar: 'bg-blue-500' },
  food: { bg: 'bg-lime-950/40 border-lime-800/40', text: 'text-lime-400', bar: 'bg-lime-500' },
  energy: { bg: 'bg-yellow-950/40 border-yellow-800/40', text: 'text-yellow-400', bar: 'bg-yellow-500' },
  technology: { bg: 'bg-cyan-950/40 border-cyan-800/40', text: 'text-cyan-400', bar: 'bg-cyan-500' },
  infrastructure: { bg: 'bg-purple-950/40 border-purple-800/40', text: 'text-purple-400', bar: 'bg-purple-500' },
  happiness: { bg: 'bg-rose-950/40 border-rose-800/40', text: 'text-rose-400', bar: 'bg-rose-500' },
  employment: { bg: 'bg-teal-950/40 border-teal-800/40', text: 'text-teal-400', bar: 'bg-teal-500' },
  inflation: { bg: 'bg-orange-950/40 border-orange-800/40', text: 'text-orange-400', bar: 'bg-orange-500' },
  foodSecurity: { bg: 'bg-lime-950/40 border-lime-800/40', text: 'text-lime-400', bar: 'bg-lime-500' },
  energyGrid: { bg: 'bg-yellow-950/40 border-yellow-800/40', text: 'text-yellow-400', bar: 'bg-yellow-500' },
  taxRate: { bg: 'bg-orange-950/40 border-orange-800/40', text: 'text-orange-400', bar: 'bg-orange-500' },
};

export const StatCard: React.FC<StatCardProps> = ({
  statKey,
  value,
  initialValue,
  highlight = false,
}) => {
  const GameIcon = STAT_GAME_ICONS[statKey] || GameIconTreasury;
  const color = STAT_COLORS[statKey];
  const label = STAT_LABELS[statKey];
  const unit = STAT_UNITS[statKey];

  const isPercentage = statKey !== 'treasury' && statKey !== 'gdp' && statKey !== 'population';
  const diff = initialValue !== undefined ? value - initialValue : 0;

  return (
    <div
      id={`stat_card_${statKey}`}
      className={`rounded-xl p-3.5 border transition-all ${color.bg} ${
        highlight ? 'ring-2 ring-cyan-400 shadow-lg shadow-cyan-950' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-lg bg-slate-950/80 border border-slate-800/80 flex items-center justify-center shrink-0 shadow-inner">
            <GameIcon className="w-5 h-5" />
          </div>
          <span className="text-xs font-semibold text-slate-300 truncate max-w-[100px] sm:max-w-none">
            {label.split('(')[0]}
          </span>
        </div>

        {diff !== 0 && (
          <span
            className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
              diff > 0
                ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800'
                : 'bg-rose-950/80 text-rose-400 border border-rose-800'
            }`}
          >
            {diff > 0 ? `+${diff}` : diff}
          </span>
        )}
      </div>

      <div className="flex items-baseline gap-1 mt-1">
        <span className={`text-xl sm:text-2xl font-black font-mono tracking-tight ${color.text}`}>
          {statKey === 'treasury' || statKey === 'gdp' ? `$${value}` : value}
        </span>
        <span className="text-xs font-medium text-slate-400">{unit}</span>
      </div>

      {isPercentage && (
        <div className="mt-2 w-full bg-slate-900/80 rounded-full h-1.5 overflow-hidden border border-slate-800">
          <div
            className={`h-full transition-all duration-500 rounded-full ${color.bar}`}
            style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
          />
        </div>
      )}
    </div>
  );
};
