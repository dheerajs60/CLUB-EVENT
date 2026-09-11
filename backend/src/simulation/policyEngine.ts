import { Router } from 'express';
import { teams, broadcast } from '../server.js';
import { POLICIES } from '../../../shared/policies.js';
import db from '../database/db.js';

export const policyRouter = Router();

policyRouter.post('/toggle', (req: any, res: any) => {
  const { teamId, policyId, token } = req.body;
  
  if (!token) return res.status(401).json({ error: 'Missing auth token' });
  
  const player = db.prepare("SELECT * FROM players WHERE token = ?").get(token) as any;
  if (!player) return res.status(401).json({ error: 'Invalid token' });
  
  const userRole = player.role;
  
  if (userRole !== 'PRIME_MINISTER' && userRole !== 'FINANCE_MINISTER' && player.role !== 'GM') {
      return res.status(403).json({ error: 'Only the Prime Minister or Finance Minister can mandate national policies.' });
  }

  const team = teams.find((t) => t.id === teamId);
  if (!team) return res.status(404).json({ error: 'Team not found' });

  const policy = POLICIES.find((p) => p.id === policyId);
  if (!policy) return res.status(400).json({ error: 'Invalid policy' });

  if (!team.activePolicies) team.activePolicies = [];

  const isActive = team.activePolicies.includes(policyId);

  if (isActive) {
      // Revoke policy
      team.activePolicies = team.activePolicies.filter(id => id !== policyId);
      broadcast('STATE_UPDATE');
      return res.json({ success: true, active: false });
  } else {
      // Enact policy
      if (team.actionPoints < policy.upfrontAp) {
          return res.status(400).json({ error: `Insufficient Action Points (Need ${policy.upfrontAp})` });
      }
      if (team.stats.treasury < policy.upfrontTreasury) {
          return res.status(400).json({ error: `Insufficient Treasury (Need $${policy.upfrontTreasury}B)` });
      }

      team.actionPoints -= policy.upfrontAp;
      team.stats.treasury -= policy.upfrontTreasury;
      team.activePolicies.push(policyId);
      
      broadcast('STATE_UPDATE');
      return res.json({ success: true, active: true });
  }
});
