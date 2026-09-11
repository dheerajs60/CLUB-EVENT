import { ResourceDefinition } from './types.js';

export const SIMPLE_RESOURCES: ResourceDefinition[] = [
  { id: 'treasury', name: 'Treasury / Fiat', category: 'Financial', unit: '$B', basePrice: 1.0, volatility: 0.0, perishability: 0.0, productionRequirements: {} },
  { id: 'food', name: 'Basic Food', category: 'Agriculture', unit: 'tons', basePrice: 50.0, volatility: 0.02, perishability: 0.05, productionRequirements: {} },
  { id: 'water', name: 'Freshwater', category: 'Natural', unit: 'GL', basePrice: 10.0, volatility: 0.01, perishability: 0.0, productionRequirements: {} },
  { id: 'energy', name: 'Energy', category: 'Energy', unit: 'TWh', basePrice: 80.0, volatility: 0.05, perishability: 0.0, productionRequirements: {} },
  { id: 'steel', name: 'Steel', category: 'Industrial', unit: 'tons', basePrice: 150.0, volatility: 0.03, perishability: 0.0, productionRequirements: { energy: 1 } },
  { id: 'cement', name: 'Cement', category: 'Industrial', unit: 'tons', basePrice: 60.0, volatility: 0.02, perishability: 0.0, productionRequirements: { energy: 0.5 } },
  { id: 'wood', name: 'Wood', category: 'Natural', unit: 'tons', basePrice: 40.0, volatility: 0.01, perishability: 0.0, productionRequirements: {} },
  { id: 'consumerGoods', name: 'Consumer Goods', category: 'Manufacturing', unit: 'crates', basePrice: 120.0, volatility: 0.04, perishability: 0.01, productionRequirements: { energy: 1 } },
];

export const COMPLEX_RESOURCES: ResourceDefinition[] = [
  // Financial
  { id: 'treasury', name: 'Treasury / Fiat', category: 'Financial', unit: '$B', basePrice: 1.0, volatility: 0.0, perishability: 0.0, productionRequirements: {} },
  { id: 'credit', name: 'Credit Capacity', category: 'Financial', unit: '$B', basePrice: 1.0, volatility: 0.01, perishability: 0.0, productionRequirements: {} },
  
  // Agriculture
  { id: 'wheat', name: 'Wheat', category: 'Agriculture', unit: 'tons', basePrice: 30.0, volatility: 0.05, perishability: 0.02, productionRequirements: { water: 2, fertilizer: 0.5 } },
  { id: 'meat', name: 'Meat & Livestock', category: 'Agriculture', unit: 'tons', basePrice: 150.0, volatility: 0.04, perishability: 0.08, productionRequirements: { wheat: 3, water: 5 } },
  { id: 'produce', name: 'Fresh Produce', category: 'Agriculture', unit: 'tons', basePrice: 60.0, volatility: 0.06, perishability: 0.15, productionRequirements: { water: 3, fertilizer: 0.2 } },
  
  // Natural / Mining
  { id: 'water', name: 'Freshwater', category: 'Natural', unit: 'GL', basePrice: 5.0, volatility: 0.01, perishability: 0.0, productionRequirements: {} },
  { id: 'iron', name: 'Iron Ore', category: 'Mining', unit: 'tons', basePrice: 40.0, volatility: 0.02, perishability: 0.0, productionRequirements: {} },
  { id: 'copper', name: 'Copper', category: 'Mining', unit: 'tons', basePrice: 85.0, volatility: 0.06, perishability: 0.0, productionRequirements: {} },
  { id: 'lithium', name: 'Lithium', category: 'Mining', unit: 'tons', basePrice: 200.0, volatility: 0.1, perishability: 0.0, productionRequirements: {} },
  { id: 'bauxite', name: 'Bauxite (Aluminum Ore)', category: 'Mining', unit: 'tons', basePrice: 30.0, volatility: 0.03, perishability: 0.0, productionRequirements: {} },
  { id: 'silicon', name: 'Silicon', category: 'Mining', unit: 'tons', basePrice: 50.0, volatility: 0.04, perishability: 0.0, productionRequirements: {} },
  { id: 'uranium', name: 'Uranium', category: 'Mining', unit: 'tons', basePrice: 300.0, volatility: 0.07, perishability: 0.0, productionRequirements: {} },
  
  // Fossil Fuels
  { id: 'oil', name: 'Crude Oil', category: 'Energy', unit: 'barrels', basePrice: 70.0, volatility: 0.08, perishability: 0.0, productionRequirements: {} },
  { id: 'coal', name: 'Coal', category: 'Energy', unit: 'tons', basePrice: 35.0, volatility: 0.03, perishability: 0.0, productionRequirements: {} },
  { id: 'naturalgas', name: 'Natural Gas', category: 'Energy', unit: 'm3', basePrice: 20.0, volatility: 0.06, perishability: 0.01, productionRequirements: {} },
  
  // Refined Energy
  { id: 'energy', name: 'Electricity', category: 'Energy', unit: 'TWh', basePrice: 50.0, volatility: 0.05, perishability: 0.0, productionRequirements: { coal: 0.5, naturalgas: 0.5 } }, // Generic average
  { id: 'fuel', name: 'Refined Fuel', category: 'Energy', unit: 'barrels', basePrice: 110.0, volatility: 0.09, perishability: 0.0, productionRequirements: { oil: 1.2, energy: 0.2 } },
  
  // Industrial Materials
  { id: 'steel', name: 'Steel', category: 'Industrial', unit: 'tons', basePrice: 120.0, volatility: 0.03, perishability: 0.0, productionRequirements: { iron: 2, coal: 1, energy: 1 } },
  { id: 'aluminum', name: 'Aluminum', category: 'Industrial', unit: 'tons', basePrice: 180.0, volatility: 0.04, perishability: 0.0, productionRequirements: { bauxite: 4, energy: 3 } },
  { id: 'plastics', name: 'Plastics', category: 'Industrial', unit: 'tons', basePrice: 90.0, volatility: 0.05, perishability: 0.0, productionRequirements: { oil: 1.5, energy: 0.5 } },
  { id: 'fertilizer', name: 'Fertilizer', category: 'Industrial', unit: 'tons', basePrice: 90.0, volatility: 0.04, perishability: 0.01, productionRequirements: { naturalgas: 1, energy: 1 } },
  { id: 'cement', name: 'Cement', category: 'Industrial', unit: 'tons', basePrice: 60.0, volatility: 0.02, perishability: 0.0, productionRequirements: { energy: 0.5 } },
  
  // Tech & Manufacturing
  { id: 'semiconductors', name: 'Semiconductors', category: 'Technology', unit: 'units', basePrice: 500.0, volatility: 0.15, perishability: 0.0, productionRequirements: { silicon: 1, copper: 0.5, lithium: 0.2, energy: 3 } },
  { id: 'electronics', name: 'Electronics', category: 'Manufacturing', unit: 'crates', basePrice: 800.0, volatility: 0.08, perishability: 0.02, productionRequirements: { semiconductors: 2, plastics: 1, copper: 0.5, energy: 2 } },
  { id: 'machinery', name: 'Heavy Machinery', category: 'Manufacturing', unit: 'units', basePrice: 1200.0, volatility: 0.05, perishability: 0.01, productionRequirements: { steel: 5, aluminum: 1, electronics: 1, energy: 5 } },
  { id: 'vehicles', name: 'Vehicles', category: 'Manufacturing', unit: 'units', basePrice: 2500.0, volatility: 0.06, perishability: 0.01, productionRequirements: { steel: 2, aluminum: 1, plastics: 1, electronics: 1, energy: 4 } },
  { id: 'arms', name: 'Military Arms', category: 'Manufacturing', unit: 'crates', basePrice: 1500.0, volatility: 0.1, perishability: 0.0, productionRequirements: { steel: 3, electronics: 1, energy: 2 } },
  { id: 'consumerGoods', name: 'Consumer Goods', category: 'Manufacturing', unit: 'crates', basePrice: 300.0, volatility: 0.04, perishability: 0.02, productionRequirements: { plastics: 1, electronics: 0.5, energy: 1 } },
  
  // Population Needs
  { id: 'medicine', name: 'Medicine', category: 'Healthcare', unit: 'crates', basePrice: 600.0, volatility: 0.02, perishability: 0.05, productionRequirements: { plastics: 0.5, energy: 2, water: 1 } },
];
