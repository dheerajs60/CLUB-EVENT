import { Team } from '../../../shared/types.js';

export function processEconomyTick(teams: Team[]) {
  for (const team of teams) {
    if (!team.stats.resources) continue;

    // 1. Reset base dynamic metrics before calculation
    let totalIndustrialOutput = 0;
    let resourceDeficitPenalty = 0;

    // 2. Process Consumption & Production Chains
    const resNames = Object.keys(team.stats.resources);
    
    // We do a two-pass to handle shortages:
    // First, try to consume.
    for (const resKey of resNames) {
      const res = team.stats.resources[resKey];
      
      // Calculate population base consumption (e.g. food/water)
      let popConsumption = 0;
      if (resKey === 'food' || resKey === 'water') {
        popConsumption = Math.floor(team.stats.population * 0.5); // 0.5 units per million people
      } else if (resKey === 'energy') {
        popConsumption = Math.floor(team.stats.population * 0.2); 
      }
      
      const totalConsumptionNeeded = res.consumption + popConsumption;
      
      // Do we have enough stockpile to meet consumption?
      let consumptionEfficiency = 1.0;
      if (totalConsumptionNeeded > 0) {
        if (res.stockpile < totalConsumptionNeeded) {
          consumptionEfficiency = res.stockpile / totalConsumptionNeeded;
          res.stockpile = 0; // consumed everything
          
          // Deficit penalty affects happiness and GDP heavily
          resourceDeficitPenalty += (1 - consumptionEfficiency) * 5; 
        } else {
          res.stockpile -= totalConsumptionNeeded;
        }
      }

      // Production relies on consumption efficiency!
      // If a country has no coal, its energy plants (which consume coal) operate at 0%.
      // For simplicity in this loop, we scale ALL production by the AVERAGE consumption efficiency of the country,
      // or we can just scale the specific resource's production by its own consumption efficiency if we track inputs.
      // Since `consumption` is aggregated in the resource, we'll apply a global industrial efficiency penalty based on shortages.
      
      const actualProduction = Math.floor(res.production * consumptionEfficiency);
      res.stockpile += actualProduction;
      
      totalIndustrialOutput += actualProduction;
    }

    // 3. Update GDP and Economy
    // GDP is a function of industrial output, population productivity, and employment.
    const baseGdp = team.stats.population * 0.1; 
    const industrialGdp = totalIndustrialOutput * 0.05;
    
    team.stats.gdp = Math.floor(baseGdp + industrialGdp);
    
    // Taxes add to treasury
    const taxRevenue = Math.floor(team.stats.gdp * ((team.stats.incomeTax + team.stats.corporateTax) / 200));
    const welfareCost = team.stats.welfareSubsidy || 0;
    
    team.stats.treasury += (taxRevenue - welfareCost);
    
    // 4. Update Happiness
    // Base happiness starts at a neutral 50, modified by taxes and welfare.
    let targetHappiness = 50;
    
    // High taxes reduce happiness (e.g., 30% combined tax = -10 happiness)
    targetHappiness -= ((team.stats.incomeTax + team.stats.corporateTax) / 3);
    
    // Welfare increases happiness
    targetHappiness += (welfareCost * 0.5);
    
    // Severe resource deficits crash happiness
    targetHappiness -= (resourceDeficitPenalty * 2);
    
    // Cap happiness
    targetHappiness = Math.max(0, Math.min(100, targetHappiness));
    
    // Smooth transition towards target happiness
    if (team.stats.happiness < targetHappiness) {
      team.stats.happiness = Math.min(100, team.stats.happiness + 1);
    } else if (team.stats.happiness > targetHappiness) {
      team.stats.happiness = Math.max(0, team.stats.happiness - 1);
    }
  }
}
