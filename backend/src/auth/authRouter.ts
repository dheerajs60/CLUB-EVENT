import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import db from '../database/db.js';
import { Role } from '../../../src/types.js';

// We import the global state
import { state } from '../simulation/globalState.js';

export const authRouter = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-123';

authRouter.post('/login', async (req, res) => {
  try {
    const { username, password, isAdmin } = req.body;
    
    if (isAdmin) {
      const gmRow = db.prepare("SELECT * FROM players WHERE role = 'GM' AND name = ?").get(username) as any;
      if (!gmRow) {
        // Fallback for initial boot if no GM exists
        if (username === 'chainquest60' && password === 'chainquest604369') {
          const token = jwt.sign({ id: 'GM', role: 'GM', isGm: true }, JWT_SECRET, { expiresIn: '12h' });
          return res.json({ success: true, token, user: { name: 'Game Master', role: 'GM', isGm: true } });
        }
        return res.status(401).json({ error: 'Invalid GM credentials' });
      }

      const match = await bcrypt.compare(password, gmRow.password);
      if (!match) return res.status(401).json({ error: 'Invalid GM credentials' });

      const token = jwt.sign({ id: gmRow.id, role: 'GM', isGm: true }, JWT_SECRET, { expiresIn: '12h' });
      return res.json({ success: true, token, user: { name: gmRow.name, role: 'GM', isGm: true } });
    }
    
    const playerRow = db.prepare("SELECT * FROM players WHERE name = ?").get(username) as any;
    if (!playerRow) return res.status(401).json({ error: 'Invalid credentials' });
    
    const match = await bcrypt.compare(password, playerRow.password);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });
    
    const token = jwt.sign(
      { id: playerRow.id, role: playerRow.role, name: playerRow.name },
      JWT_SECRET,
      { expiresIn: '12h' }
    );
    return res.json({ 
      success: true, 
      token, 
      user: { 
        id: playerRow.id,
        name: playerRow.name, 
        role: playerRow.role,
        teamId: playerRow.countryId,
        wsToken: playerRow.token,
        isGm: false
      } 
    });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

authRouter.post('/login-token', (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ error: "Missing token" });
  
  const player = db.prepare("SELECT * FROM players WHERE token = ?").get(token) as any;
  if (!player) return res.status(401).json({ error: "Invalid token" });

  const authData = {
    id: player.id,
    name: player.name,
    role: player.role,
    teamId: player.countryId,
    wsToken: player.token,
    isGm: false,
  };

  const jwtToken = jwt.sign(
    { id: player.id, role: player.role, name: player.name },
    JWT_SECRET,
    { expiresIn: '12h' }
  );

  res.json({ success: true, token: jwtToken, user: authData });
});

authRouter.post('/invite', (req, res) => {
  const { pmToken, ministerName, stateId } = req.body;
  const pm = db.prepare("SELECT * FROM players WHERE token = ?").get(pmToken) as any;
  
  if (!pm || pm.role !== "PRIME_MINISTER") {
    return res.status(403).json({ error: "Only PM can invite ministers" });
  }

  const existingMinisters = db.prepare("SELECT count(*) as count FROM players WHERE countryId = ? AND role = 'MINISTER'").get(pm.countryId) as any;
  if (existingMinisters.count >= 2) {
    return res.status(400).json({ error: "Maximum 2 ministers allowed per country" });
  }

  const token = Math.random().toString(36).substring(2, 10).toUpperCase();
  const ministerId = `p_${Math.random().toString(36).substring(2, 8)}`;
  
  db.prepare("INSERT INTO players (id, gameId, countryId, stateId, role, name, token) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
    ministerId, pm.gameId, pm.countryId, stateId, "MINISTER", ministerName, token
  );

  res.json({ success: true, inviteToken: token, message: "Minister invited successfully" });
});

authRouter.post('/join', (req, res) => {
  const { teamCode, playerName, role } = req.body;
  if (!teamCode || !playerName || !role) {
    return res.status(400).json({ error: 'Missing required parameters: teamCode, playerName, role' });
  }

  const team = state.teams.find((t) => t.code.toUpperCase() === teamCode.trim().toUpperCase());
  if (!team) {
    return res.status(404).json({ error: `No nation found with code "${teamCode.toUpperCase()}". Check GM console.` });
  }

  const typedRole = role as Role;
  const existingPlayer = team.players[typedRole];
  if (existingPlayer && existingPlayer.name.toLowerCase() !== playerName.trim().toLowerCase()) {
    return res.status(409).json({ error: `Role ${typedRole} is already occupied by ${existingPlayer.name}.` });
  }

  const player = {
    id: `player_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    name: playerName.trim(),
    role: typedRole,
    teamId: team.id,
    isOnline: true,
    joinedAt: Date.now(),
  };

  team.players[typedRole] = player;
  
  // Note: we can't broadcast easily from here unless we export broadcast from server or pass it.
  // The client will get the state on connect via WS anyway.
  
  return res.json({
    success: true,
    player,
    team,
    gameState: state.gameState,
  });
});

authRouter.post('/gm', (req, res) => {
  const { password } = req.body;
  if (password === 'gm2026' || password === 'admin') {
    return res.json({ success: true, isGm: true });
  }
  return res.status(401).json({ error: 'Invalid Game Master authorization key' });
});
