import express from 'express';
import { state } from './globalState.js';
import { DEVELOPMENT_CATALOG } from '../../../shared/developmentCatalog.js';

export const aiRouter = express.Router();

// Mock AI advice for the prototype unless the user provides an OPENAI_API_KEY in the .env
aiRouter.post('/advice', async (req, res) => {
  const { teamId } = req.body;
  const team = state.teams.find(t => t.id === teamId);
  
  if (!team) return res.status(404).json({ error: 'Team not found' });

  // Analyze the physical economy
  const resources = team.stats.resources;
  let criticalWarnings = [];
  let strategicOpportunities = [];

  for (const [resId, resData] of Object.entries(resources)) {
    // Basic stockpile checks
    if (resData.stockpile < resData.consumption * 10 && resData.consumption > resData.production) {
      criticalWarnings.push(`WARNING: ${resId.toUpperCase()} is operating at a deficit. Reserves will deplete soon. Secure supply contracts or boost production.`);
    }
    if (resData.stockpile > 50000 && resId !== 'treasury' && resId !== 'water' && resId !== 'sand') {
      strategicOpportunities.push(`Surplus ${resId.toUpperCase()} detected. Consider bulk exports to struggling nations.`);
    }
    
    // Bottleneck checks (e.g. if we have high energy production capacity but low fuel/coal)
    if (resId === 'energy' && resData.production < resData.consumption && ((resources.fuel?.stockpile || 0) < 1000 || (resources.coal?.stockpile || 0) < 1000)) {
        criticalWarnings.push(`BOTTLENECK: Energy grid is starved of raw combustibles (Fuel/Coal). Import raw materials immediately to restore base-load power.`);
    }
  }

  // Scan catalog for recommendations
  const eligibleActions = DEVELOPMENT_CATALOG.filter(a => {
      if (a.prerequisites) {
          if (a.prerequisites.minDevLevel && (team.developmentLevel || 1) < a.prerequisites.minDevLevel) return false;
          if (a.prerequisites.requiredActionIds) {
              const missing = a.prerequisites.requiredActionIds.filter(id => !team.completedActionIds?.includes(id));
              if (missing.length > 0) return false;
          }
          if (a.prerequisites.requireActiveCrisisId && team.activeCrisis?.crisisId !== a.prerequisites.requireActiveCrisisId) return false;
      }
      return !team.appliedActionIds.includes(a.id);
  });
  
  if (eligibleActions.length > 0) {
      // Pick a random eligible action or one that boosts a deficit resource
      const recommended = eligibleActions[0];
      strategicOpportunities.push(`RECOMMENDED DIRECTIVE: ${recommended.title}. ${recommended.description}`);
  }

  // Population Consumption & Happiness checks
  if (team.stats.food < 30 || team.stats.water < 30) {
      criticalWarnings.push(`CRITICAL: Population starvation/dehydration imminent. Enact Agricultural Priority or import food/water.`);
  }
  
  if (team.stats.happiness < 40) {
      criticalWarnings.push(`CRITICAL: National Happiness is dangerously low (${Math.floor(team.stats.happiness)}%). Consider lowering taxes, enacting welfare policies, or importing Consumer Goods to placate the public.`);
  }

  if (team.stats.treasury > 1000) {
    strategicOpportunities.push("High treasury reserves. Consider offering high-interest loans to desperate nations or investing in global infrastructure.");
  }

  // Fallback generic advice
  if (criticalWarnings.length === 0 && strategicOpportunities.length === 0) {
    strategicOpportunities.push("Economy is currently stable. Focus on diplomatic alliances and long-term treaty negotiations.");
  }

  // In a production environment, we would send this entire state object to an LLM:
  /*
  const prompt = `You are the chief AI advisor for the nation of ${team.name}. Here is our current state: ${JSON.stringify(team.stats)}...`;
  const response = await fetch('https://api.openai.com/v1/chat/completions', { ... });
  */

  res.json({
    success: true,
    advice: {
      timestamp: Date.now(),
      criticalWarnings,
      strategicOpportunities,
      rawAnalysis: "AI Heuristics Engine v2.0 - Analysis Complete"
    }
  });
});
