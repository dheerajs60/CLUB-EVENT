import { DevelopmentAction, Role } from '../types.js';

export const DEVELOPMENT_ACTIONS: DevelopmentAction[] = [
  // ==========================================
  // 1. PRIME MINISTER (Supreme Sovereign Executive)
  // ==========================================
  {
    id: 'act_pm_tax_policy',
    title: 'National Tax Policy Reform',
    role: 'PRIME_MINISTER',
    costTreasury: 10,
    costAp: 1,
    durationSeconds: 20,
    cooldownSeconds: 60,
    category: 'Governance',
    statEffects: {
      gdp: 28,
      happiness: 6,
      employment: 1.5,
      inflation: -0.3,
    },
    description: 'Restructure national corporate and income brackets to incentivize private investment, expand employment, and broaden sovereign revenues.',
  },
  
  // ==========================================
  // 4. INDUSTRY & INFRASTRUCTURE MEGAPROJECTS (Operational Industry)
  // ==========================================
  {
    id: 'act_ind_heavy_steel_mill',
    title: 'Construct Heavy Steel Foundry',
    role: 'ANY', // Any minister can propose, PM must approve
    costTreasury: 40,
    costAp: 3,
    resourceCost: { iron: 5000, coal: 3000, cement: 2000 },
    durationSeconds: 45,
    cooldownSeconds: 120,
    requiresPmApproval: true,
    category: 'Infrastructure',
    statEffects: { gdp: 15, employment: 3 },
    productionEffects: { steel: 500 }, // Permanently adds 500 steel production per tick (before energy scaling)
    description: 'Construct a massive state-owned steel foundry. Costs huge amounts of raw materials but permanently boosts domestic steel production capacity.',
  },
  {
    id: 'act_ind_oil_refinery',
    title: 'National Oil Refinery Complex',
    role: 'ANY',
    costTreasury: 60,
    costAp: 3,
    resourceCost: { steel: 4000, cement: 4000, machinery: 1000 },
    durationSeconds: 60,
    cooldownSeconds: 180,
    requiresPmApproval: true,
    category: 'Infrastructure',
    statEffects: { gdp: 20, infrastructure: 5 },
    productionEffects: { fuel: 800 },
    description: 'Build a state-of-the-art petroleum refinery to permanently increase national Fuel production, crucial for military and logistics.',
  },
  {
    id: 'act_ind_nuclear_plant',
    title: 'Nuclear Power Plant (Fission)',
    role: 'ANY',
    costTreasury: 120,
    costAp: 5,
    resourceCost: { steel: 8000, cement: 10000, uranium: 500, technology: 500 },
    durationSeconds: 120,
    cooldownSeconds: 300,
    requiresPmApproval: true,
    category: 'Infrastructure',
    statEffects: { gdp: 10, infrastructure: 20 },
    productionEffects: { energy: 2000 },
    description: 'Construct a massive Nuclear Power Plant. Enormously expensive and slow to build, but provides a colossal permanent boost to the national Energy Grid.',
  },
  
  // ==========================================
  {
    id: 'act_pm_national_investment',
    title: 'Strategic National Megaproject',
    role: 'PRIME_MINISTER',
    costTreasury: 35,
    costAp: 2,
    durationSeconds: 30,
    cooldownSeconds: 90,
    requiresPmApproval: true,
    category: 'Governance',
    statEffects: {
      gdp: 45,
      infrastructure: 14,
      technology: 10,
      employment: 2.5,
    },
    description: 'Supreme executive authorization for cross-ministerial infrastructure corridors, modern industrial hubs, and national research complexes.',
  },
  {
    id: 'act_pm_emergency_budget',
    title: 'Emergency Sovereign Liquidity Budget',
    role: 'PRIME_MINISTER',
    costTreasury: -30, // Net gain in treasury by issuing sovereign debt facilities
    costAp: 1,
    durationSeconds: 15,
    cooldownSeconds: 60,
    category: 'Governance',
    statEffects: {
      gdp: -8,
      inflation: 0.8,
    },
    description: 'Issue sovereign emergency bonds to immediately inject cash reserves into the Treasury before crises strike.',
  },
  {
    id: 'act_pm_trade_approval',
    title: 'Multilateral Trade & Commerce Accord',
    role: 'PRIME_MINISTER',
    costTreasury: 15,
    costAp: 1,
    durationSeconds: 25,
    cooldownSeconds: 60,
    category: 'Diplomacy',
    statEffects: {
      gdp: 32,
      happiness: 5,
      employment: 1.8,
    },
    description: 'Ratify international trade agreements to remove tariffs, expand export markets, and stabilize critical supply lines.',
  },

  // ==========================================
  // 2. FINANCE MINISTER (Macroeconomic & Treasury Reserves)
  // ==========================================
  {
    id: 'act_fin_economic_allocation',
    title: 'Adjust Economic Allocation & Fiscal Credit',
    role: 'FINANCE_MINISTER',
    costTreasury: 15,
    costAp: 1,
    durationSeconds: 18,
    cooldownSeconds: 45,
    category: 'Finance',
    statEffects: {
      gdp: 30,
      happiness: 5,
      employment: 2.0,
      inflation: -0.2,
    },
    description: 'Channel credit guarantees and central bank facilities toward high-productivity domestic sectors and small-business expansion.',
  },
  {
    id: 'act_fin_emergency_reserve',
    title: 'Emergency Reserve Capital Mobilization',
    role: 'FINANCE_MINISTER',
    costTreasury: 5,
    costAp: 1,
    durationSeconds: 15,
    cooldownSeconds: 50,
    category: 'Finance',
    statEffects: {
      treasury: 25,
      gdp: -4,
      inflation: 0.4,
    },
    description: 'Liquidate low-yield foreign sovereign assets to fortify liquid cash buffers and balance-of-payments resilience.',
  },
  {
    id: 'act_fin_investment_package',
    title: 'National Capital Investment Package',
    role: 'FINANCE_MINISTER',
    costTreasury: 25,
    costAp: 1,
    durationSeconds: 25,
    cooldownSeconds: 60,
    category: 'Finance',
    statEffects: {
      gdp: 38,
      technology: 8,
      happiness: 4,
      employment: 1.8,
    },
    description: 'Direct sovereign wealth funds into strategic technology firms, commercial venture incubators, and export manufacturers.',
  },

  // ==========================================
  // 3. HEALTH & ENVIRONMENT MINISTER (Bio-Security & Food Resilience)
  // ==========================================
  {
    id: 'act_health_food_resilience',
    title: 'Food Resilience & Agricultural Safeguards',
    role: 'HEALTH_ENVIRONMENT_MINISTER',
    costTreasury: 16,
    costAp: 1,
    durationSeconds: 20,
    cooldownSeconds: 45,
    category: 'Health',
    statEffects: {
      food: 18,
      happiness: 6,
      employment: 1.0,
    },
    description: 'Deploy sensor-guided irrigation, subterranean calorie vaults, and climate-resilient seed stocks to insulate against famines.',
  },
  {
    id: 'act_health_expansion',
    title: 'Universal Healthcare & Biosafety Network',
    role: 'HEALTH_ENVIRONMENT_MINISTER',
    costTreasury: 22,
    costAp: 1,
    durationSeconds: 25,
    cooldownSeconds: 60,
    category: 'Health',
    statEffects: {
      happiness: 16,
      population: 2,
      food: 8,
    },
    description: 'Construct modern regional emergency hospitals, automated epidemiology diagnostic labs, and biosafety monitoring stations.',
  },
  {
    id: 'act_env_protection',
    title: 'Environmental Protection & Watershed Restoration',
    role: 'HEALTH_ENVIRONMENT_MINISTER',
    costTreasury: 18,
    costAp: 1,
    durationSeconds: 20,
    cooldownSeconds: 50,
    category: 'Health',
    statEffects: {
      food: 14,
      happiness: 8,
      energy: 6,
    },
    description: 'Remediate polluted river ecosystems, enforce carbon sequestration regulations, and secure potable municipal water supplies.',
  },

  // ==========================================
  // 4. INFRASTRUCTURE & TRANSPORT MINISTER (Power Grids & Transit)
  // ==========================================
  {
    id: 'act_infra_power_grid',
    title: 'Power Grid Modernization & Microgrid Interconnects',
    role: 'INFRASTRUCTURE_TRANSPORT_MINISTER',
    costTreasury: 22,
    costAp: 1,
    durationSeconds: 20,
    cooldownSeconds: 50,
    category: 'Infrastructure',
    statEffects: {
      energy: 18,
      infrastructure: 10,
    },
    description: 'Harden high-voltage regional transmission grids, install grid-scale battery arrays, and interconnect renewable power stations.',
  },
  {
    id: 'act_infra_logistics_expansion',
    title: 'Logistics Freight & Automated Rail Corridors',
    role: 'INFRASTRUCTURE_TRANSPORT_MINISTER',
    costTreasury: 25,
    costAp: 1,
    durationSeconds: 25,
    cooldownSeconds: 60,
    category: 'Infrastructure',
    statEffects: {
      infrastructure: 18,
      gdp: 26,
      employment: 1.5,
    },
    description: 'Electrify inter-city freight railway lines and expand automated deep-water container terminals to eradicate cargo bottlenecks.',
  },
  {
    id: 'act_infra_project',
    title: 'Heavy Industry & High-Tech Infrastructure Project',
    role: 'INFRASTRUCTURE_TRANSPORT_MINISTER',
    costTreasury: 28,
    costAp: 2,
    durationSeconds: 30,
    cooldownSeconds: 75,
    category: 'Infrastructure',
    statEffects: {
      infrastructure: 16,
      energy: 12,
      gdp: 22,
      technology: 8,
    },
    description: 'Construct automated industrial parks, specialized robotic foundries, and modular energy sub-stations across regional manufacturing zones.',
  },
];

// Helper to find actions available to a role (including canonical and legacy mapping)
export function getActionsForRole(role: Role): DevelopmentAction[] {
  return DEVELOPMENT_ACTIONS.filter((act) => {
    if (act.role === 'ANY' || act.role === role) return true;
    if (role === 'MINISTER_AGRI' || role === 'STATE_NORTH_MINISTER') {
      return act.role === 'FINANCE_MINISTER';
    }
    if (role === 'MINISTER_INDUSTRY' || role === 'STATE_COAST_MINISTER') {
      return act.role === 'INFRASTRUCTURE_TRANSPORT_MINISTER';
    }
    if (role === 'MINISTER_TECH' || role === 'STATE_HEARTLAND_MINISTER') {
      return act.role === 'HEALTH_ENVIRONMENT_MINISTER';
    }
    return false;
  });
}

export function getActionById(actionId: string): DevelopmentAction | undefined {
  return DEVELOPMENT_ACTIONS.find((a) => a.id === actionId);
}
