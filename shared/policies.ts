import { CountryStats, Role } from './types.js';

export interface Policy {
  id: string;
  name: string;
  category: 'Welfare' | 'Economy' | 'Industry' | 'Environment' | 'Security';
  description: string;
  
  // Cost to enact
  upfrontAp: number;
  upfrontTreasury: number;
  
  // Ongoing cost per tick (per hour/minute depending on scale, assume per tick)
  upkeepTreasury: number; // $B per tick
  
  // Continuous Effects while active
  happinessImpact: number;
  healthImpact?: number; // Maps to infrastructure or generic welfare
  statEffects?: Partial<CountryStats>;
  productionModifiers?: Partial<Record<string, number>>; // Multiplier: 1.1 = +10% production
  consumptionModifiers?: Partial<Record<string, number>>; // Multiplier: 0.9 = -10% consumption
}

export const POLICIES: Policy[] = [
  // WELFARE
  {
    id: 'pol_universal_healthcare',
    name: 'Universal Healthcare',
    category: 'Welfare',
    description: 'Provides free healthcare to all citizens. Massively boosts happiness but drains treasury.',
    upfrontAp: 50,
    upfrontTreasury: 100,
    upkeepTreasury: 5,
    happinessImpact: 15,
    consumptionModifiers: { medicine: 1.5 } // Citizens consume more medicine
  },
  {
    id: 'pol_strict_rationing',
    name: 'Strict Resource Rationing',
    category: 'Welfare',
    description: 'Caps citizen consumption of basic goods. Reduces shortages but causes widespread anger.',
    upfrontAp: 20,
    upfrontTreasury: 0,
    upkeepTreasury: 0,
    happinessImpact: -20,
    consumptionModifiers: { food: 0.5, water: 0.5, consumerGoods: 0.2 }
  },
  
  // ECONOMY
  {
    id: 'pol_corporate_subsidies',
    name: 'Corporate Subsidies',
    category: 'Economy',
    description: 'Incentivizes private sector growth. Boosts GDP and employment but costs treasury.',
    upfrontAp: 30,
    upfrontTreasury: 50,
    upkeepTreasury: 3,
    happinessImpact: 2,
    statEffects: { gdp: 5 } // Continuous boost
  },
  {
    id: 'pol_price_controls',
    name: 'National Price Controls',
    category: 'Economy',
    description: 'Artificially keeps goods cheap. Slightly boosts happiness but harms GDP growth.',
    upfrontAp: 40,
    upfrontTreasury: 0,
    upkeepTreasury: 1,
    happinessImpact: 5,
    statEffects: { gdp: -2 }
  },

  // INDUSTRY
  {
    id: 'pol_industrial_overdrive',
    name: 'Mandatory Overtime (Industry)',
    category: 'Industry',
    description: 'Forces laborers to work extended shifts. Increases all industrial production at the cost of happiness.',
    upfrontAp: 15,
    upfrontTreasury: 0,
    upkeepTreasury: 0,
    happinessImpact: -10,
    productionModifiers: { steel: 1.2, cement: 1.2, aluminum: 1.2, consumerGoods: 1.2 }
  },
  {
    id: 'pol_agri_subsidies',
    name: 'Agricultural Subsidies',
    category: 'Industry',
    description: 'Provides free water and fertilizer to farmers. Boosts food production.',
    upfrontAp: 20,
    upfrontTreasury: 20,
    upkeepTreasury: 2,
    happinessImpact: 3,
    productionModifiers: { food: 1.3, wheat: 1.3, meat: 1.3, produce: 1.3 }
  },

  // ENVIRONMENT
  {
    id: 'pol_green_energy_mandate',
    name: 'Green Energy Mandate',
    category: 'Environment',
    description: 'Forces reduction in fossil fuel usage. Lowers pollution (boosts happiness) but reduces energy output.',
    upfrontAp: 40,
    upfrontTreasury: 50,
    upkeepTreasury: 0,
    happinessImpact: 8,
    productionModifiers: { energy: 0.8 },
    consumptionModifiers: { coal: 0.5, oil: 0.5, naturalgas: 0.5 }
  }
];
