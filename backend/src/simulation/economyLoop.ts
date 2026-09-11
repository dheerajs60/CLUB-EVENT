import { broadcast, teams, gameState, resourceDefinitions } from '../server.js';
import { state } from './globalState.js';
import { POLICIES } from '../../../shared/policies.js';

export function startEconomyLoop() {
  console.log("Starting continuous live economy tick loop...");
  
  setInterval(() => {
    if (!gameState.isTimerRunning) return;

    for (const team of teams) {
      const stats = team.stats;
      const resourcesObj = stats.resources;
      
      // -- PROCESS SUPPLY CONTRACTS & LOANS --
      let tickIncome = 0;
      let tickExpense = 0;
      
      const activeContracts = state.trades.filter(t => t.status === 'ACCEPTED' && t.isSupplyContract);
      for (const contract of activeContracts) {
          if (contract.durationSeconds !== undefined) {
              contract.durationSeconds -= 1;
              if (contract.durationSeconds <= 0) {
                  contract.status = 'EXPIRED';
                  continue;
              }
          }
          
          // Both parties must exist
          const sender = teams.find(t => t.id === contract.fromTeamId);
          const receiver = teams.find(t => t.id === contract.toTeamId);
          if (!sender || !receiver) continue;
          
          if (team.id === sender.id) {
             if (contract.offered.treasury) tickExpense += (contract.offered.treasury / 60);
             if (contract.requested.treasury) tickIncome += (contract.requested.treasury / 60);
          } else if (team.id === receiver.id) {
             if (contract.offered.treasury) tickIncome += (contract.offered.treasury / 60);
             if (contract.requested.treasury) tickExpense += (contract.requested.treasury / 60);
          }
      }
      
      const activeLoans = state.loans.filter(l => l.status === 'ACTIVE');
      for (const loan of activeLoans) {
          // Borrower pays interest
          if (team.id === loan.borrowerTeamId) {
             tickExpense += ((loan.principal * (loan.interestRate / 100)) / loan.durationSeconds);
          } else if (team.id === loan.lenderTeamId) {
             tickIncome += ((loan.principal * (loan.interestRate / 100)) / loan.durationSeconds);
          }
      }
      
      stats.treasury += tickIncome - tickExpense;
      
      const activePolicyDefs = (team.activePolicies || []).map(id => POLICIES.find(p => p.id === id)).filter(p => !!p);

      // 0. Apply Policy Upkeep
      let policyUpkeep = 0;
      let policyHappinessBonus = 0;
      activePolicyDefs.forEach(p => {
         if (p && p.upkeepTreasury) policyUpkeep += (p.upkeepTreasury / 60); // Assuming upkeep is per minute tick, scaled to seconds
         if (p && p.happinessImpact) policyHappinessBonus += p.happinessImpact;
         if (p && p.statEffects) {
             if (p.statEffects.gdp) stats.gdp += (p.statEffects.gdp / 60);
         }
      });
      stats.treasury -= policyUpkeep;
      if (stats.treasury < 0) stats.treasury = 0;

      // 1. Taxation & Disposable Income
      const grossIncome = (stats.gdp * 1000) / stats.population; // $ per capita
      
      // Demographics impact
      const poorRatio = stats.demographics?.wealthDistribution?.poor || 40;
      const richRatio = stats.demographics?.wealthDistribution?.rich || 20;
      
      // High income tax hurts, but rich populations have higher evasion
      const effectiveIncomeTaxRate = stats.incomeTax * (1 - (richRatio / 100) * 0.2);
      stats.disposableIncome = grossIncome * (1 - (effectiveIncomeTaxRate / 100));

      // 2. Population Satisfaction (Policy Driven)
      // Poor population heavily depends on welfare. High taxes piss everyone off.
      let taxPenalty = ((stats.incomeTax - 15) * 1.2) + ((stats.corporateTax - 15) * 0.8);
      let welfareBonus = (stats.welfareSubsidy * 2.5) * (poorRatio / 40); // More effective if poor population is higher
      
      let satisfaction = 50 - taxPenalty + welfareBonus + policyHappinessBonus;
      
      // 3. Process Physical Economy & Shortages
      let activeShortages = 0;
      let energyBottleneck = 1.0;

      for (const [key, resource] of Object.entries(resourcesObj)) {
        const def = resourceDefinitions.find(r => r.id === key);
        if (!def) continue;

        const tickProduction = resource.production / 60;
        
        // Baseline consumption scaled by population
        let tickConsumption = resource.consumption / 60;
        
        // Dynamic population-driven consumption
        const popMillions = stats.population / 1000000;
        if (key === 'food') tickConsumption += (popMillions * 0.5) / 60; // 0.5 tons of food per million pop per tick
        if (key === 'water') tickConsumption += (popMillions * 0.8) / 60;
        if (key === 'energy') tickConsumption += (popMillions * 0.2) / 60;
        if (key === 'consumerGoods') tickConsumption += (popMillions * 0.1) / 60;
        if (key === 'medicine') tickConsumption += (popMillions * 0.05) / 60;

        // Wealth/Disposable Income modifier for luxury/consumer goods
        if (key === 'consumerGoods' || key === 'food' || key === 'electronics' || key === 'vehicles') {
            tickConsumption *= (1 + (Math.max(0, stats.disposableIncome - 2000) / 10000));
        }

        // Add active crisis consumption modifiers
        if (team.activeCrisis && !team.activeCrisis.isResolved && team.activeCrisis.resourceConsumptionModifiers) {
            const modifier = team.activeCrisis.resourceConsumptionModifiers[key];
            if (typeof modifier === 'number') {
                tickConsumption += (modifier / 60); // e.g., Flood adds huge Water consumption demand
            }
        }

        let actualProduction = tickProduction;
        let actualConsumption = tickConsumption;

        // Apply Policy Modifiers
        activePolicyDefs.forEach(p => {
           if (p && p.productionModifiers && p.productionModifiers[key]) {
               actualProduction *= p.productionModifiers[key];
           }
           if (p && p.consumptionModifiers && p.consumptionModifiers[key]) {
               actualConsumption *= p.consumptionModifiers[key];
           }
        });
        
        // If there are production requirements, check inputs
        if (def.productionRequirements && Object.keys(def.productionRequirements).length > 0) {
          let bottleneckRatio = 1.0;
          for (const [reqId, reqAmt] of Object.entries(def.productionRequirements)) {
            const requiredPerTick = reqAmt * tickProduction;
            const available = resourcesObj[reqId]?.stockpile || 0;
            if (requiredPerTick > 0) {
              const ratio = available / requiredPerTick;
              if (ratio < bottleneckRatio) {
                bottleneckRatio = ratio;
              }
            }
          }
          // Energy shortage acts as an overarching bottleneck too
          actualProduction *= Math.min(bottleneckRatio, energyBottleneck);
          
          // Deduct inputs
          for (const [reqId, reqAmt] of Object.entries(def.productionRequirements)) {
            const consumed = reqAmt * actualProduction;
            if (resourcesObj[reqId]) {
              resourcesObj[reqId].stockpile -= consumed;
            }
          }
        }

        // Process Supply Contracts for Physical Resources
        for (const contract of activeContracts) {
            if (team.id === contract.fromTeamId) {
                if (contract.offered[key as keyof typeof contract.offered]) actualConsumption += (contract.offered[key as keyof typeof contract.offered]! / 60);
                if (contract.requested[key as keyof typeof contract.requested]) actualProduction += (contract.requested[key as keyof typeof contract.requested]! / 60);
            } else if (team.id === contract.toTeamId) {
                if (contract.offered[key as keyof typeof contract.offered]) actualProduction += (contract.offered[key as keyof typeof contract.offered]! / 60);
                if (contract.requested[key as keyof typeof contract.requested]) actualConsumption += (contract.requested[key as keyof typeof contract.requested]! / 60);
            }
        }

        // Closing Stock = Opening Stock + Production + Imports - Consumption - Exports
        // (Crisis Losses are applied immediately when the crisis triggers, not here)
        resource.stockpile += (actualProduction + (resource.imports/60) - actualConsumption - (resource.exports/60));
        
        if (resource.stockpile < 0) resource.stockpile = 0;

        // SHORTAGE PROPAGATION
        if (resource.stockpile < resource.requiredReserve) {
          activeShortages++;
          const shortageSeverity = 1 - (resource.stockpile / Math.max(1, resource.requiredReserve)); // 0 to 1

          if (key === 'food' || key === 'water' || key === 'medicine') {
            satisfaction -= (shortageSeverity * 5); // Huge hit to satisfaction
            // Severe shortages cause population decline (Health crisis)
            if (shortageSeverity > 0.5 && stats.population > 0) {
               stats.population -= (stats.population * 0.0001); // 0.01% die-off per tick under extreme famine/drought
            }
          } else if (key === 'energy' || key === 'fuel') {
            energyBottleneck = Math.max(0.1, 1 - (shortageSeverity * 1.5)); // Caps industrial production heavily
            stats.infrastructure -= (shortageSeverity * 0.1);
          } else if (key === 'steel' || key === 'cement' || key === 'aluminum') {
            stats.gdp -= (shortageSeverity * 0.05); // Economic slow down
            stats.infrastructure -= (shortageSeverity * 0.05);
          } else if (key === 'consumerGoods') {
            satisfaction -= (shortageSeverity * 2); // Unhappy without goods
          }
        }
      }

      // Natural Population Growth (if satisfaction is decent and no famine)
      if (satisfaction > 40 && activeShortages < 2) {
         stats.population += (stats.population * 0.00005); // Very slow growth
      }

      stats.populationSatisfaction = Math.max(0, Math.min(100, satisfaction));

      // 4. Calculate Final Happiness
      // Heavily relies on population satisfaction, minus active shortage panics
      stats.happiness = stats.populationSatisfaction - (activeShortages * 2);
      stats.happiness = Math.max(0, Math.min(100, stats.happiness));
      stats.infrastructure = Math.max(0, Math.min(100, stats.infrastructure));
      stats.gdp = Math.max(1, stats.gdp);
    }

    // BROADCAST CHANGES
    // In a real optimized system we'd only broadcast delta state, but for now we broadcast full state
    // We rely on the existing broadcast mechanism in server.ts
    // For now we will emit an event or call the function directly
    broadcast('STATE_UPDATE');
  }, 1000); // Run every 1 second
}
