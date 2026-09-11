import express from 'express';
import { state } from './globalState.js';
import { broadcast, teams } from '../server.js';
import { GameNotification, AssignedCrisis } from '../../../shared/types.js';
import { GENERAL_CRISES_POOL } from '../../../src/data/crises.js';

export const eventRouter = express.Router();

export function triggerGlobalEvent(
  type: 'MARKET_CRASH' | 'AUCTION_START' | 'GLOBAL_EVENT',
  title: string,
  message: string,
  severity: 'INFO' | 'WARNING' | 'CRITICAL' | 'SUCCESS',
  payload?: any
) {
  const notif: GameNotification = {
    id: `event_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    type,
    title,
    message,
    severity,
    timestamp: Date.now(),
  };

  state.notifications.unshift(notif);
  if (state.notifications.length > 50) {
    state.notifications.pop();
  }

  // Execute Event Logic
  if (type === 'MARKET_CRASH') {
    // A market crash universally damages GDP and treasury globally
    for (const team of state.teams) {
      team.stats.treasury = Math.max(0, team.stats.treasury * 0.8);
      team.stats.gdp = Math.max(100, team.stats.gdp * 0.85);
      team.stats.inflation = Math.min(20, team.stats.inflation + 3.0);
    }
  }

  broadcast('STATE_UPDATE');
  return notif;
}

export function startRandomEventEngine() {
  console.log("Starting Random Event Engine...");
  
  setInterval(() => {
     // Every 30 seconds, 10% chance to fire a random global or local crisis
     if (Math.random() < 0.1) {
         if (teams.length === 0) return;
         
         // Pick random team
         const targetTeam = teams[Math.floor(Math.random() * teams.length)];
         
         // Prevent assigning multiple crises to the same team at once for balance
         if (targetTeam.activeCrisis && !targetTeam.activeCrisis.isResolved) {
             return; 
         }
         
         // Pick random crisis
         const crisisDef = GENERAL_CRISES_POOL[Math.floor(Math.random() * GENERAL_CRISES_POOL.length)];
         
         const newCrisis: AssignedCrisis = {
            crisisId: crisisDef.id,
            title: crisisDef.title,
            briefing: crisisDef.briefing,
            description: crisisDef.description,
            relevantRole: crisisDef.relevantRole,
            category: crisisDef.category,
            assignedAt: Date.now(),
            isResolved: false,
            penalties: crisisDef.penalties,
            activePenalties: crisisDef.penalties,
            resourceConsumptionModifiers: crisisDef.resourceConsumptionModifiers,
            mitigationRate: 0
         };
         
         targetTeam.activeCrisis = newCrisis;
         
         // Immediately apply instantaneous physical resource losses if defined
         if (crisisDef.resourcePenalties) {
             for (const [resKey, amount] of Object.entries(crisisDef.resourcePenalties)) {
                 if (targetTeam.stats.resources[resKey]) {
                     targetTeam.stats.resources[resKey].stockpile = Math.max(0, targetTeam.stats.resources[resKey].stockpile - amount);
                 }
             }
         }
         
         triggerGlobalEvent(
             'CRISIS_ALERT',
             `CRITICAL: ${crisisDef.title}`,
             `A severe national emergency has struck ${targetTeam.name}.`,
             'CRITICAL'
         );
     }
  }, 30000); // 30s intervals
}

eventRouter.post('/trigger', (req, res) => {
  const { type, title, message, severity, payload } = req.body;
  if (!type || !title || !message || !severity) {
    return res.status(400).json({ error: 'Missing required event parameters' });
  }

  const notif = triggerGlobalEvent(type, title, message, severity, payload);
  res.json({ success: true, notification: notif });
});

// Used by PMs to resolve a crisis
eventRouter.post('/resolve-crisis', (req, res) => {
  const { teamId, crisisId, optionId } = req.body;
  const team = teams.find((t) => t.id === teamId);
  if (!team) return res.status(404).json({ error: 'Team not found' });

  const crisis = team.activeCrisis;
  if (!crisis || crisis.crisisId !== crisisId || crisis.isResolved) {
    return res.status(400).json({ error: 'Crisis not active' });
  }

  const crisisDef = GENERAL_CRISES_POOL.find(c => c.id === crisisId);
  if (!crisisDef) return res.status(400).json({ error: 'Crisis definition not found' });
  const opt = crisisDef.responseOptions.find(o => o.id === optionId);
  if (!opt) return res.status(400).json({ error: 'Option not found' });
  
  if (team.stats.treasury < opt.costTreasury) {
      return res.status(400).json({ error: 'Insufficient Treasury' });
  }

  // Deduct costs
  team.stats.treasury -= opt.costTreasury;
  if (opt.costStat) {
      for (const [k, v] of Object.entries(opt.costStat)) {
          const key = k as keyof typeof team.stats;
          if (typeof team.stats[key] === 'number') {
              (team.stats[key] as number) += v;
          }
      }
  }
  
  if (opt.costResource) {
      for (const [k, v] of Object.entries(opt.costResource)) {
          if (team.stats.resources[k]) {
              if (team.stats.resources[k].stockpile < v) {
                  return res.status(400).json({ error: `Insufficient ${k}` });
              }
              team.stats.resources[k].stockpile -= v;
          }
      }
  }
  
  // Apply recovery
  for (const [k, v] of Object.entries(opt.recovery)) {
      const key = k as keyof typeof team.stats;
      if (typeof team.stats[key] === 'number') {
          (team.stats[key] as number) = Math.min(100, Math.max(0, (team.stats[key] as number) + v));
      }
  }

  crisis.isResolved = true;
  crisis.chosenResponseId = optionId;
  crisis.resolvedAt = Date.now();
  team.resolvedCrises.push(crisisId);

  const notif: GameNotification = {
    id: `res_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    type: 'GLOBAL_EVENT',
    title: 'Crisis Averted',
    message: `${team.name} has successfully navigated the ${crisis.title} emergency.`,
    severity: 'SUCCESS',
    timestamp: Date.now(),
    countryId: teamId
  };
  // state.notifications.unshift(notif);

  broadcast('STATE_UPDATE');
  res.json({ success: true });
});
