import { 
  Team, 
  Role,
  CountryStats, 
  StateData, 
  NeedType, 
  NeedState, 
  StateSector, 
  SectorState, 
  ResourceType, 
  ResourceState, 
  ALL_NEEDS, 
  ALL_SECTORS, 
  DevelopmentLevel,
  TaxPolicy,
  NationalBudgetDistribution
} from '../types.js';
import { COMPLEX_RESOURCES } from '../../shared/resourcePresets.js';

export const INITIAL_ZONES = [
  { id: 'zone_a', name: 'Zone Alpha: Northern Coalition' },
  { id: 'zone_b', name: 'Zone Beta: Equatorial Concord' },
  { id: 'zone_c', name: 'Zone Gamma: Oceanic Rim' },
];

export const DEFAULT_EMBLEMS = [
  '🦅', '👑', '🛡️', '🌊', '⚡', '☀️', '🌾', '🦁', '🏔️', '🌲', '⚓', '🕊️'
];

export const BALANCED_STARTING_STATS: CountryStats = {
  treasury: 150,
  gdp: 900,
  population: 100, // Will be dynamically adjusted based on 1 Billion / N
  food: 75,
  energy: 75,
  technology: 75,
  happiness: 75,
  employment: 93,
  inflation: 2.5,
  infrastructure: 75,
  resources: Object.fromEntries(COMPLEX_RESOURCES.map(r => [r.id, { stockpile: 10000, production: 1000, consumption: 800 }])),
  foodSecurity: 75,
  energyGrid: 75,
  taxRate: 20,
};

export function createDefaultNeeds(populationM: number): Record<NeedType, NeedState> {
  const consumerM = populationM * 0.7;
  const needsMap = {} as Record<NeedType, NeedState>;

  const configs: Record<NeedType, { label: string; unit: string; baseRate: number }> = {
    Food: { label: 'Food & Nutrition', unit: 'kCal/capita', baseRate: 0.35 },
    Water: { label: 'Clean Water & Hydration', unit: 'm³/capita', baseRate: 0.40 },
    Housing: { label: 'Shelter & Habitats', unit: 'dwellings', baseRate: 0.30 },
    Healthcare: { label: 'Medical Care & Pharma', unit: 'treatments', baseRate: 0.25 },
    Education: { label: 'Education & Training', unit: 'school-places', baseRate: 0.25 },
    Energy: { label: 'Power & Fuel Supply', unit: 'MWh', baseRate: 0.35 },
    Transport: { label: 'Public & Freight Transit', unit: 'passenger-km', baseRate: 0.30 },
    Connectivity: { label: 'Data & Telecommunications', unit: 'Gbps', baseRate: 0.25 },
    Recreation: { label: 'Parks, Culture & Leisure', unit: 'facilities', baseRate: 0.20 },
    Safety: { label: 'Public Security & Civil Shield', unit: 'patrols', baseRate: 0.20 },
  };

  for (const need of ALL_NEEDS) {
    const cfg = configs[need];
    const demand = Math.round(consumerM * cfg.baseRate * 10) / 10;
    const supply = Math.round(demand * 0.95 * 10) / 10;
    const fulfillment = Math.min(100, Math.round((supply / Math.max(1, demand)) * 100));
    needsMap[need] = {
      need,
      label: cfg.label,
      demand,
      supply,
      fulfillment,
      shortage: Math.max(0, Math.round((demand - supply) * 10) / 10),
      unit: cfg.unit,
    };
  }

  return needsMap;
}

export function createDefaultSectors(): Record<StateSector, SectorState> {
  const sectorsMap = {} as Record<StateSector, SectorState>;

  const configs: Record<StateSector, { name: string; baseCap: number; empShare: number }> = {
    agriculture: { name: 'Agricultural Sector', baseCap: 80, empShare: 18 },
    energy: { name: 'Energy Grid & Utilities', baseCap: 75, empShare: 12 },
    industry: { name: 'Industrial Manufacturing', baseCap: 78, empShare: 22 },
    healthcare: { name: 'Healthcare & Life Sciences', baseCap: 72, empShare: 14 },
    technology: { name: 'High-Tech & Digital Systems', baseCap: 70, empShare: 12 },
    construction: { name: 'Civil Construction & Infra', baseCap: 74, empShare: 10 },
    services: { name: 'Commercial & Financial Services', baseCap: 82, empShare: 12 },
  };

  for (const s of ALL_SECTORS) {
    const cfg = configs[s];
    sectorsMap[s] = {
      sector: s,
      name: cfg.name,
      baseCapacity: cfg.baseCap,
      workforceEfficiency: 1.0,
      effectiveProduction: cfg.baseCap,
      allocatedBudget: 15,
      employmentShare: cfg.empShare,
    };
  }

  return sectorsMap;
}

export function createDefaultResources(): Record<ResourceType, ResourceState> {
  const resMap = {} as Record<ResourceType, ResourceState>;

  for (const r of COMPLEX_RESOURCES) {
    resMap[r.id] = {
      type: r.id,
      name: r.name,
      stockpile: 100,
      productionRate: 30,
      demandRate: 28,
      consumptionRate: 28,
      shortage: 0,
      marketPrice: r.basePrice,
      unit: r.unit,
    };
  }

  return resMap;
}

export function generateDynamicStates(countryId: string, countryName: string, countryCode: string, totalCountryPopM = 100): StateData[] {
  const statePop = Math.round((totalCountryPopM / 3) * 100) / 100;
  const producerPop = Math.round(statePop * 0.30 * 100) / 100;
  const consumerPop = Math.round(statePop * 0.70 * 100) / 100;

  const stateDefinitions = [
    {
      subName: 'Northern Province (Finance & Agrilands)',
      codeSuffix: 'NP',
      role: 'FINANCE_MINISTER' as const,
      roleBonus: 'Treasury & Agricultural Heartland',
    },
    {
      subName: 'Coastal Corridor (Infrastructure & Industry)',
      codeSuffix: 'CC',
      role: 'INFRASTRUCTURE_TRANSPORT_MINISTER' as const,
      roleBonus: 'Ports, Energy Grid & Heavy Logistics',
    },
    {
      subName: 'Heartland Biosphere (Health & Environment)',
      codeSuffix: 'HB',
      role: 'HEALTH_ENVIRONMENT_MINISTER' as const,
      roleBonus: 'Biosafety, Ecology & Medical Infrastructure',
    },
  ];

  return stateDefinitions.map((def, idx) => {
    const stateId = `${countryId}_state_${idx + 1}`;
    return {
      id: stateId,
      countryId,
      name: `${countryName} ${def.subName}`,
      code: `${countryCode}-${def.codeSuffix}`,
      ministerRole: def.role,
      population: statePop,
      producerPopulation: producerPop,
      consumerPopulation: consumerPop,
      births: Math.round(statePop * 0.012 * 100) / 100,
      deaths: Math.round(statePop * 0.008 * 100) / 100,
      immigration: 0.1,
      emigration: 0.1,
      employment: 93,
      unemployment: 7,
      gdp: Math.round((900 / 3) * 10) / 10,
      developmentLevel: 3 as DevelopmentLevel,
      developmentScore: 56,
      happiness: 75,
      infrastructure: 75,
      technology: 75,
      energyReliability: 82,
      treasuryBudgetShare: 33.3,
      needs: createDefaultNeeds(statePop),
      amenities: {
        healthcare: 74,
        education: 76,
        housing: 78,
        water: 80,
        sanitation: 77,
        electricity: 82,
        transport: 73,
        safety: 79,
        recreation: 71,
      },
      sectors: createDefaultSectors(),
      resources: createDefaultResources(),
      projects: [],
    };
  });
}

export function createDynamicNation(params: {
  name: string;
  code: string;
  emblem?: string;
  creatorPlayerId?: string;
  zoneIndex?: number;
  countryPopulationM?: number;
}): Team {
  const zone = INITIAL_ZONES[(params.zoneIndex ?? 0) % INITIAL_ZONES.length];
  const initialPop = params.countryPopulationM || 100;
  const initialStats: CountryStats = { 
    ...BALANCED_STARTING_STATS,
    population: initialPop,
  };
  const id = `nation_${params.code.toLowerCase().replace(/[^a-z0-9]/g, '')}_${Date.now().toString(36)}`;

  const states = generateDynamicStates(id, params.name.trim(), params.code.trim().toUpperCase(), initialPop);

  const defaultTaxPolicy: TaxPolicy = {
    incomeTax: 20,
    corporateTax: 18,
    salesTax: 12,
    tradeDuty: 5,
  };

  const defaultBudgetDistribution: NationalBudgetDistribution = {
    healthcare: 22,
    education: 18,
    infrastructure: 25,
    defence: 15,
    research: 10,
    stateSubsidies: 10,
  };

  return {
    id,
    name: params.name.trim(),
    code: params.code.trim().toUpperCase(),
    emblem: params.emblem || '🏛️',
    creatorPlayerId: params.creatorPlayerId,
    zoneId: zone.id,
    zoneName: zone.name,
    stats: { ...initialStats },
    initialStats: { ...initialStats },
    states,
    developmentLevel: 3,
    developmentScore: 56,
    taxPolicy: defaultTaxPolicy,
    budgetDistribution: defaultBudgetDistribution,
    resources: createDefaultResources(),
    actionPoints: 5,
    maxActionPoints: 5,
    players: {
      PRIME_MINISTER: null,
      FINANCE_MINISTER: null,
      HEALTH_ENVIRONMENT_MINISTER: null,
      INFRASTRUCTURE_TRANSPORT_MINISTER: null,
    },
    unassignedMembers: [],
    isReady: false,
    activeCrisis: null,
    resolvedCrises: [],
    appliedActionIds: [],
    activeProjects: [],
    activePolicies: [],
    taxRate: 20,
    globalFundContribution: 0,
    aidGiven: 0,
    aidReceived: 0,
    successfulTradesCount: 0,
    crisisMitigatedCount: 0,
    createdAt: Date.now(),
  };
}

export const INITIAL_TEAMS: Team[] = [];

export function createBalancedTeams(): Team[] {
  return [];
}

