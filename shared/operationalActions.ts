import { OperationalAction } from './types.js';

export const OPERATIONAL_ACTIONS: OperationalAction[] = [
  // --- RESOURCE & MARKET ACTIONS ---
  {
    id: 'op_buy_cement_bulk',
    title: 'Emergency Bulk Cement Purchase',
    category: 'Market',
    role: 'ANY',
    cost: { treasury: 2 }, // $2B
    effect: { resources: { cement: 5000 } },
    cooldownSeconds: 60,
    description: 'Procure 5,000 Cement from international private markets at a premium to stabilize domestic infrastructure projects.',
    expectedImpactString: 'Cost: $2B | Effect: +5,000 Cement'
  },
  {
    id: 'op_buy_steel_bulk',
    title: 'Emergency Bulk Steel Purchase',
    category: 'Market',
    role: 'ANY',
    cost: { treasury: 3 }, // $3B
    effect: { resources: { steel: 5000 } },
    cooldownSeconds: 60,
    description: 'Procure 5,000 Steel from global markets to prevent construction sector collapse.',
    expectedImpactString: 'Cost: $3B | Effect: +5,000 Steel'
  },
  {
    id: 'op_import_food_emergency',
    title: 'Emergency Food Import',
    category: 'Market',
    role: 'ANY',
    cost: { treasury: 5 },
    effect: { resources: { food: 10000 } },
    cooldownSeconds: 120,
    description: 'Bypass standard trade routes to immediately import 10,000 Food units to prevent starvation.',
    expectedImpactString: 'Cost: $5B | Effect: +10,000 Food'
  },
  {
    id: 'op_import_energy_emergency',
    title: 'Emergency Fuel Import',
    category: 'Market',
    role: 'ANY',
    cost: { treasury: 6 },
    effect: { resources: { energy: 15000 } },
    cooldownSeconds: 120,
    description: 'Secure spot-market fuel contracts to rapidly inject 15,000 Energy into the grid.',
    expectedImpactString: 'Cost: $6B | Effect: +15,000 Energy'
  },

  // --- INDUSTRY & PRODUCTION ACTIONS ---
  {
    id: 'op_overtime_steel',
    title: 'Mandate Steel Overtime Production',
    category: 'Industry',
    role: 'ANY',
    cost: { treasury: 1, resources: { energy: 2000 } }, // Costs extra money & energy
    effect: { resources: { steel: 3000 }, stats: { happiness: -1 } }, // Angers workers
    cooldownSeconds: 90,
    description: 'Force heavy industry into 24/7 shifts. Rapidly produces 3,000 Steel but burns 2,000 Energy and frustrates the workforce.',
    expectedImpactString: 'Cost: $1B, 2k Energy | Effect: +3,000 Steel, -1 Happiness'
  },
  {
    id: 'op_agricultural_priority',
    title: 'Agricultural Priority Mode',
    category: 'Industry',
    role: 'ANY',
    cost: { resources: { water: 5000, energy: 1000 } },
    effect: { resources: { food: 8000 } },
    cooldownSeconds: 180,
    description: 'Divert massive amounts of water and energy to immediately force a high-yield crop harvest.',
    expectedImpactString: 'Cost: 5k Water, 1k Energy | Effect: +8,000 Food'
  },

  // --- INFRASTRUCTURE ACTIONS ---
  {
    id: 'op_build_housing',
    title: 'Construct Public Housing Complex',
    category: 'Infrastructure',
    role: 'ANY',
    cost: { treasury: 4, resources: { cement: 3000, steel: 1000, energy: 500 } },
    effect: { stats: { happiness: 3, infrastructure: 1, populationSatisfaction: 2 } },
    cooldownSeconds: 300,
    description: 'Utilize physical materials to rapidly construct housing, providing a lasting boost to citizen happiness and infrastructure.',
    expectedImpactString: 'Cost: $4B, 3k Cement, 1k Steel | Effect: +3 Happiness, +1 Infra'
  },
  {
    id: 'op_build_power_plant',
    title: 'Construct New Power Plant',
    category: 'Infrastructure',
    role: 'ANY',
    cost: { treasury: 10, resources: { cement: 5000, steel: 5000 } },
    effect: { production: { energy: 100 } }, // +100 permanent tick production
    cooldownSeconds: 600,
    description: 'A major infrastructure project requiring immense physical resources. Permanently increases baseline Energy production.',
    expectedImpactString: 'Cost: $10B, 5k Cement, 5k Steel | Effect: +100 Energy/tick'
  },
  
  // --- POLICY ACTIONS (Instant one-offs) ---
  {
    id: 'op_ration_water',
    title: 'National Water Rationing',
    category: 'Policy',
    role: 'ANY',
    cost: {},
    effect: { resources: { water: 5000 }, stats: { happiness: -4, populationSatisfaction: -4 } },
    cooldownSeconds: 240,
    description: 'Legally restrict civilian water usage to forcefully recoup 5,000 Water reserves at the cost of public outrage.',
    expectedImpactString: 'Cost: -4 Happiness | Effect: +5,000 Water'
  }
];
