import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import http from 'http';
import path from 'path';
import { WebSocketServer, WebSocket } from 'ws';
import { INITIAL_TEAMS } from '../../src/data/teams.js';
import { COMPLEX_RESOURCES } from '../../shared/resourcePresets.js';
import { DEVELOPMENT_CATALOG } from '../../shared/developmentCatalog.js';
import { processEconomyTick } from './simulation/economyEngine.js';
import { runEventDirector } from './simulation/eventDirector.js';
import { OPERATIONAL_ACTIONS } from '../../shared/operationalActions.js';
import { GENERAL_CRISES_POOL, ZONAL_CRISES_POOL, WORLD_THREAT_CRISIS, INITIAL_RESOLUTIONS } from '../../src/data/crises.js';
import { calculateTeamScores, computeFinalAwards } from '../../src/utils/scoring.js';
import {
  Team,
  GameState,
  GamePhase,
  TradeOffer,
  ChatMessage,
  WorldCouncilResolution,
  Role,
  CountryStats,
  PHASE_DURATIONS,
  ResourceDefinition,
} from '../../src/types.js';

const PORT = parseInt(process.argv.find(arg => /^\d+$/.test(arg)) || process.env.PORT || "3000");

// Deep clone helper
function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

// Global in-memory state with deep cloned initial data

import { createDynamicNation } from '../../src/data/teams.js';
import db from "./database/db.js";
import crypto from "crypto";
import bcrypt from "bcryptjs";

export let teams: Team[] = [];

export function loadGameStateFromDB() {
  teams = [];
  try {
    const dbCountries = db.prepare("SELECT * FROM countries").all() as any[];
    for (const c of dbCountries) {
      const newTeam = createDynamicNation({ 
        name: c.name, 
        code: c.code, 
        emblem: '🌍', 
        zoneIndex: 0, 
        countryPopulationM: c.population / 1000000 
      });
      newTeam.id = c.id;
      newTeam.stats.gdp = c.gdp;
      newTeam.stats.treasury = c.treasury;
      teams.push(newTeam);
    }
    
    // Hydrate players from SQLite so frontend sees them
    const dbPlayers = db.prepare("SELECT * FROM players").all() as any[];
    for (const p of dbPlayers) {
      const t = teams.find(team => team.id === p.countryId);
      if (t) {
        t.players[p.role] = { id: p.id, name: p.name, role: p.role, isGm: false } as any;
      }
    }
    
    // Load Game State
    const activeGame = db.prepare("SELECT * FROM games WHERE status != 'ENDED' ORDER BY startTime DESC LIMIT 1").get() as any;
    if (activeGame) {
      gameState.phase = activeGame.phase as any;
      gameState.timerSeconds = activeGame.timerSeconds;
    }
    
    console.log(`Loaded ${teams.length} teams from database.`);
  } catch(e) { console.error(e); }
}

let trades: TradeOffer[] = [];
let chatMessages: ChatMessage[] = [
  {
    id: 'msg_init',
    teamId: 'system',
    teamName: 'UN Global Control',
    playerName: 'System Monitor',
    playerRole: 'GM',
    channel: 'GLOBAL',
    content: 'Crisis command channel operational. All delegations report to your respective national cabinets.',
    timestamp: Date.now(),
    isAnnouncement: true,
  },
];
let resolutions: WorldCouncilResolution[] = deepClone(INITIAL_RESOLUTIONS);

export let gameState: GameState = {
  phase: 'SETUP',
  timerSeconds: PHASE_DURATIONS.SETUP,
  isTimerRunning: false,
  threatMeter: 75,
  globalFund: 0,
  showLeaderboard: true,
  announcement: 'Phase 0: Setup Phase active. Review national reserves and allocate initial development capital.',
  activeZonalCrises: {
    zone_a: null,
    zone_b: null,
    zone_c: null,
  },
  resolutions: deepClone(INITIAL_RESOLUTIONS),
  treaties: [],
  lastTickTime: Date.now(),
  adminBank: 10000000,
  auctions: [],
};

export let resourceDefinitions: ResourceDefinition[] = COMPLEX_RESOURCES;

loadGameStateFromDB();

// Router imports moved down
import { startEconomyLoop } from './simulation/economyLoop.js';
startEconomyLoop();

import "./simulation/engine.js";
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-123';
const app = express();
app.use(express.json());

import { authRouter } from './auth/authRouter.js';
import { tradeRouter } from './diplomacy/tradeEngine.js';
import { chatRouter } from './diplomacy/chatEngine.js';
import { aiRouter } from './simulation/aiAdvisor.js';
import { eventRouter, startRandomEventEngine } from './simulation/eventEngine.js';
import { policyRouter } from './simulation/policyEngine.js';

app.use('/api/auth', authRouter);
app.use('/api/diplomacy', tradeRouter);
app.use('/api/chat', chatRouter);
app.use('/api/ai', aiRouter);
app.use('/api/events', eventRouter);
app.use('/api/policies', policyRouter);

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

// Track connected WebSocket clients
interface ClientMeta {
  ws: WebSocket;
  teamId?: string;
  role?: Role;
  playerName?: string;
  isGm?: boolean;
}
const clients = new Set<ClientMeta>();

function getPublicState() {
  const scores = calculateTeamScores(teams);
  const awards = computeFinalAwards(teams, scores);
  return {
    gameState,
    teams,
    trades,
    chatMessages: chatMessages.slice(-100),
    resolutions,
    scores,
    awards,
    resourceDefinitions,
  };
}

export function broadcast(type: string, data?: any) {
  const payload = JSON.stringify({
    type,
    payload: data || getPublicState(),
    timestamp: Date.now(),
  });
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
}

// Authoritative Timer Loop
setInterval(() => {
  let needsStateBroadcast = false;

  if (gameState.isTimerRunning && gameState.timerSeconds > 0) {
    gameState.timerSeconds -= 1;

    // In World Threat phase, threat meter creeps up slowly
    if (gameState.phase === 'WORLD_THREAT' && gameState.timerSeconds % 600 === 0 && gameState.timerSeconds > 0) {
      gameState.threatMeter = Math.min(100, gameState.threatMeter + 0.1);
    }

    // Auto broadcast timer sync every 5 seconds or at 0
    if (gameState.timerSeconds % 5 === 0 || gameState.timerSeconds === 0) {
      broadcast('TIMER_TICK', {
        timerSeconds: gameState.timerSeconds,
        isTimerRunning: gameState.isTimerRunning,
        phase: gameState.phase,
        threatMeter: gameState.threatMeter,
      });
    }

    // Auto-transition phase when timer hits zero
    if (gameState.timerSeconds === 0) {
      const phases: GamePhase[] = ['SETUP', 'GENERAL_CRISIS', 'ZONAL_CRISIS', 'WORLD_THREAT', 'FINAL_SCORING'];
      const currentIndex = phases.indexOf(gameState.phase);
      if (currentIndex !== -1 && currentIndex < phases.length - 1) {
        const nextPhase = phases[currentIndex + 1];
        transitionToPhase(nextPhase);
        needsStateBroadcast = true;
      }
    }
  }

  // Process Construction Queues globally every second
  for (const team of teams) {
    if (!team.activeProjects) team.activeProjects = [];
    
    let projCompleted = false;
    team.activeProjects = team.activeProjects.filter(proj => {
      proj.remainingSeconds -= 1;
      
      if (proj.remainingSeconds <= 0) {
        // Project Finished!
        const action = DEVELOPMENT_CATALOG.find(a => a.id === proj.actionId);
        if (action) {
          // Apply stat effects
          for (const [key, value] of Object.entries(action.statEffects)) {
            const statKey = key as keyof CountryStats;
            if (typeof value === 'number') {
              team.stats[statKey] = Math.max(0, Math.min(100, team.stats[statKey] + value));
              if (statKey === 'gdp' || statKey === 'treasury') {
                team.stats[statKey] = Math.max(0, team.stats[statKey]); // No cap for GDP/Treasury
              }
            }
          }

          // Apply tax effects
          if (action.taxImpact) {
            for (const [key, value] of Object.entries(action.taxImpact)) {
                const statKey = key as keyof CountryStats;
                if (typeof value === 'number') {
                    team.stats[statKey] = Math.max(0, team.stats[statKey] + value);
                }
            }
          }

          if (action.happinessImpact) {
            team.stats.happiness = Math.max(0, Math.min(100, team.stats.happiness + action.happinessImpact));
            team.stats.populationSatisfaction = Math.max(0, Math.min(100, team.stats.populationSatisfaction + action.happinessImpact));
          }
          
          // Apply Physical Production Effects (Operational Industry Layer)
          if (action.productionEffects) {
              for (const [resKey, addedProd] of Object.entries(action.productionEffects)) {
                  if (team.stats.resources[resKey]) {
                      team.stats.resources[resKey].production += addedProd;
                  }
              }
          }
          
          if (action.consumptionEffects) {
              for (const [resKey, addedCons] of Object.entries(action.consumptionEffects)) {
                  if (team.stats.resources[resKey]) {
                      team.stats.resources[resKey].consumption += addedCons;
                  }
              }
          }
          
          team.appliedActionIds.push(proj.actionId);
          if (!team.completedActionIds) team.completedActionIds = [];
          team.completedActionIds.push(proj.actionId);
          
          chatMessages.push({
            id: `act_log_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
            teamId: team.id,
            teamName: team.name,
            playerName: 'Engineering Corps',
            playerRole: 'INFRASTRUCTURE_TRANSPORT_MINISTER',
            channel: 'TEAM',
            content: `SUCCESS: ${action.title} construction completed!`,
            timestamp: Date.now(),
          });
          
          projCompleted = true;
          needsStateBroadcast = true;
        }
        return false; // Remove from active queue
      }
      return true; // Keep in queue
    });

    if (projCompleted) {
      // Could broadcast to just one team, but Global STATE_UPDATE ensures sync for now
    }
  }

  // Run the true economy simulation every 5 seconds (1 game week)
  if (gameState.isTimerRunning && gameState.timerSeconds % 5 === 0) {
    processEconomyTick(teams);
    
    // Check for random global events every minute (or just pass to event director to manage frequency)
    if (gameState.timerSeconds % 60 === 0) {
      runEventDirector(gameState, teams, chatMessages);
    }
    
    needsStateBroadcast = true;
  }

  if (needsStateBroadcast) {
    broadcast('STATE_UPDATE');
  }

  // Process Auctions
  if (gameState.auctions && gameState.auctions.length > 0) {
    let resolvedAny = false;
    for (const auction of gameState.auctions) {
      if (!auction.isResolved && Date.now() >= auction.endsAt) {
        auction.isResolved = true;
        resolvedAny = true;

        if (auction.highestBidderId) {
          const winner = teams.find(t => t.id === auction.highestBidderId);
          if (winner) {
            gameState.adminBank += auction.highestBid;
            for (const [k, v] of Object.entries(auction.rewardStats || {})) {
              const sk = k as keyof CountryStats;
              if (typeof v === 'number') {
                winner.stats[sk] += v;
              }
            }
            chatMessages.push({
              id: `auc_res_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
              teamId: 'system',
              teamName: 'World Bank',
              playerName: 'Auctioneer',
              playerRole: 'GM',
              channel: 'GLOBAL',
              content: `🎉 AUCTION CONCLUDED: ${winner.name} won '${auction.title}' for $${auction.highestBid}B!`,
              timestamp: Date.now(),
              isAnnouncement: true,
            });
          }
        } else {
          chatMessages.push({
            id: `auc_res_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
            teamId: 'system',
            teamName: 'World Bank',
            playerName: 'Auctioneer',
            playerRole: 'GM',
            channel: 'GLOBAL',
            content: `AUCTION CONCLUDED: '${auction.title}' ended with no bids.`,
            timestamp: Date.now(),
            isAnnouncement: true,
          });
        }
      }
    }
    if (resolvedAny) needsStateBroadcast = true;
  }

  // Automated Crisis & Global Threat Mechanics (every 15 seconds)
  if (gameState.isTimerRunning && gameState.timerSeconds % 15 === 0 && gameState.timerSeconds > 0) {
    let globalThreatIncrease = 0;
    
    for (const team of teams) {
      if (team.activeCrisis && !team.activeCrisis.isResolved) {
        let crisisDealtDamage = false;
        
        // Apply 10% of the penalty every 15 seconds
        for (const [k, v] of Object.entries(team.activeCrisis.penalties)) {
          const sk = k as keyof CountryStats;
          if (typeof v === 'number' && v < 0) {
            const damage = Math.min(-1, Math.floor(v * 0.1)); // At least 1 point of damage
            
            // Check if stat is already 0, if not apply damage
            if (team.stats[sk] > 0) {
              team.stats[sk] = Math.max(0, team.stats[sk] + damage);
              crisisDealtDamage = true;
            }
          }
        }
        
        if (crisisDealtDamage) {
          globalThreatIncrease += 0.05;
          needsStateBroadcast = true;
          
          // Optional: send a chat warning to the team
          if (Math.random() < 0.2) { // 20% chance to spam chat to avoid flooding
            chatMessages.push({
              id: `crisis_dmg_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
              teamId: team.id,
              teamName: team.name,
              playerName: 'System Alert',
              playerRole: 'GM',
              channel: 'TEAM',
              content: `⚠️ WARNING: Unresolved crisis [${team.activeCrisis.title}] is actively draining national resources.`,
              timestamp: Date.now(),
            });
          }
        }
      }
    }
    
    if (globalThreatIncrease > 0) {
      gameState.threatMeter += globalThreatIncrease;
    }
  }
  
  // HARD CAP: Threat cannot exceed 70% before WORLD_THREAT phase
  if (gameState.phase !== 'WORLD_THREAT' && gameState.phase !== 'FINAL_SCORING') {
      if (gameState.threatMeter > 70) {
          gameState.threatMeter = 70;
      }
  } else {
      gameState.threatMeter = Math.min(100, gameState.threatMeter);
  }
  
  if (gameState.isTimerRunning && gameState.timerSeconds % 15 === 0 && gameState.timerSeconds > 0) {
      needsStateBroadcast = true;
  }
  
  // Game Over / Global Collapse Logic
  if (gameState.threatMeter >= 100 && gameState.phase !== 'FINAL_SCORING') {
    gameState.phase = 'FINAL_SCORING';
    gameState.isTimerRunning = false;
    gameState.announcement = "CRITICAL ALERT: Global Threat has reached 100%. Planetary collapse imminent. The simulation has been terminated.";
    needsStateBroadcast = true;
    
    chatMessages.push({
      id: `game_over_${Date.now()}`,
      teamId: 'system',
      teamName: 'UN Global Command',
      playerName: 'System Override',
      playerRole: 'GM',
      channel: 'GLOBAL',
      content: `🚨 PLANETARY COLLAPSE 🚨 The Global Threat Meter reached 100%. Civilization has fallen.`,
      timestamp: Date.now(),
      isAnnouncement: true,
    });
  }

  // Process Auctions
  if (gameState.auctions && gameState.auctions.length > 0) {
    const now = Date.now();
    let auctionResolved = false;

    for (const auction of gameState.auctions) {
      if (!auction.isResolved && now >= auction.endsAt) {
        auction.isResolved = true;
        auctionResolved = true;

        if (auction.highestBidderId) {
          const winner = teams.find(t => t.id === auction.highestBidderId);
          if (winner) {
            if (auction.creatorTeamId) {
              const creator = teams.find(t => t.id === auction.creatorTeamId);
              if (creator) creator.stats.treasury += auction.highestBid;
            } else {
              gameState.adminBank += auction.highestBid;
            }

            // Apply rewards to winner
            for (const [key, val] of Object.entries(auction.rewardStats || {})) {
              winner.stats[key as keyof CountryStats] += (val as number);
            }
            for (const [key, val] of Object.entries(auction.rewardResources || {})) {
              const resKey = key as keyof typeof winner.stockpile;
              winner.stockpile[resKey] = (winner.stockpile[resKey] || 0) + (val as number);
            }
            
            chatMessages.push({
              id: `auc_log_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
              teamId: 'system',
              teamName: 'World Bank Auction',
              playerName: 'System',
              playerRole: 'GM',
              channel: 'GLOBAL',
              content: `AUCTION CONCLUDED: ${winner.name} won '${auction.title}' for $${auction.highestBid}B.`,
              timestamp: Date.now(),
              isAnnouncement: true,
            });
          }
        } else {
          // Refund to creator if applicable
          if (auction.creatorTeamId) {
            const creator = teams.find(t => t.id === auction.creatorTeamId);
            if (creator) {
              for (const [key, val] of Object.entries(auction.rewardStats || {})) {
                creator.stats[key as keyof CountryStats] += (val as number);
              }
              for (const [key, val] of Object.entries(auction.rewardResources || {})) {
                const resKey = key as keyof typeof creator.stockpile;
                creator.stockpile[resKey] = (creator.stockpile[resKey] || 0) + (val as number);
              }
            }
          }

          chatMessages.push({
            id: `auc_log_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
            teamId: 'system',
            teamName: 'World Bank Auction',
            playerName: 'System',
            playerRole: 'GM',
            channel: 'GLOBAL',
            content: `AUCTION CONCLUDED: No bids placed for '${auction.title}'. Item withdrawn.`,
            timestamp: Date.now(),
            isAnnouncement: true,
          });
        }
      }
    }

    if (auctionResolved) {
      gameState.auctions = gameState.auctions.filter(a => !a.isResolved);
      needsStateBroadcast = true;
    }
  }

  // Micro-Events Engine (Every 60 seconds)
  if (gameState.isTimerRunning && gameState.timerSeconds % 60 === 0 && gameState.timerSeconds > 0) {
      teams.forEach(team => {
          // 20% chance per minute for a team to experience a micro-event
          if (Math.random() < 0.2) {
              const events = [
                  { title: "Bumper Harvest", msg: "Excellent agricultural yields have boosted national food reserves.", effect: () => team.stats.resources.food.stockpile += 500 },
                  { title: "Local Strike", msg: "A localized industrial strike temporarily halted cement production.", effect: () => team.stats.resources.cement.stockpile = Math.max(0, team.stats.resources.cement.stockpile - 200) },
                  { title: "Tech Breakthrough", msg: "A minor innovation in automation has slightly boosted the GDP.", effect: () => team.stats.gdp += 10 },
                  { title: "Infrastructure Wear", msg: "Routine wear and tear has slightly degraded the national grid.", effect: () => team.stats.infrastructure = Math.max(0, team.stats.infrastructure - 2) },
                  { title: "Citizen Parade", msg: "A spontaneous national festival has improved population mood.", effect: () => team.stats.populationSatisfaction = Math.min(100, team.stats.populationSatisfaction + 3) },
                  { title: "Water Main Break", msg: "A major utility failure resulted in the loss of strategic water reserves.", effect: () => team.stats.resources.water.stockpile = Math.max(0, team.stats.resources.water.stockpile - 300) }
              ];
              
              const ev = events[Math.floor(Math.random() * events.length)];
              ev.effect();
              needsStateBroadcast = true;
              
              chatMessages.push({
                id: `micro_ev_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
                teamId: team.id,
                teamName: team.name,
                playerName: 'Internal Affairs',
                playerRole: 'GM',
                channel: 'TEAM',
                content: `📰 [MICRO-EVENT] ${ev.title}: ${ev.msg}`,
                timestamp: Date.now(),
              });
          }
      });
  }

  if (needsStateBroadcast) {
    broadcast('STATE_UPDATE');
  }

}, 1000);

// --- REST API ENDPOINTS ---


app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password, isAdmin } = req.body;
    
    if (isAdmin) {
      if (username === 'chainquest60' && password === 'chainquest604369') { // GM Login
        const token = jwt.sign({ id: 'GM', role: 'GM', isGm: true }, JWT_SECRET, { expiresIn: '12h' });
        return res.json({ success: true, token, user: { name: 'Game Master', role: 'GM', isGm: true } });
      }
      return res.status(401).json({ error: 'Invalid GM credentials' });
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

app.post("/api/games", (req, res) => {
  const { teamCount, duration } = req.body;
  if (!teamCount || teamCount < 1) return res.status(400).json({ error: "Invalid teamCount" });

  const gameId = "GAME_" + crypto.randomBytes(4).toString("hex").toUpperCase();
  const startTime = Date.now();
  
  const basePop = 1000000000;
  const popPerCountry = Math.floor(basePop / teamCount);
  const popPerState = Math.floor(popPerCountry / 3);

  const insertCountry = db.prepare("INSERT INTO countries (id, gameId, name, code, population, gdp, treasury) VALUES (?, ?, ?, ?, ?, ?, ?)");
  const insertState = db.prepare("INSERT INTO states (id, gameId, countryId, name, population, producerPopulation, consumerPopulation) VALUES (?, ?, ?, ?, ?, ?, ?)");
  const insertPlayer = db.prepare("INSERT INTO players (id, gameId, countryId, role, name, token, password) VALUES (?, ?, ?, ?, ?, ?, ?)");

  const defaultPassword = bcrypt.hashSync('password123', 10);

  const transaction = db.transaction(() => {
    // Clear old data for simple N-team prototype
    db.prepare("DELETE FROM games").run();
    db.prepare("DELETE FROM countries").run();
    db.prepare("DELETE FROM states").run();
    db.prepare("DELETE FROM players").run();
    db.prepare("DELETE FROM country_resources").run();
    db.prepare("DELETE FROM global_resources").run();

    db.prepare("INSERT INTO games (id, status, teamCount, duration, phase, startTime, timerSeconds) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
      gameId, "SETUP", teamCount, duration || 21600, "SETUP", startTime, duration || 21600
    );

    for (let i = 1; i <= teamCount; i++) {
      const countryId = "C_" + crypto.randomBytes(4).toString("hex").toUpperCase();
      const code = "T" + String(i).padStart(2, '0');
      insertCountry.run(countryId, gameId, "Nation " + i, code, popPerCountry, 500, 200);

      // 3 States
      for (let s = 1; s <= 3; s++) {
        const stateId = "S_" + crypto.randomBytes(4).toString("hex").toUpperCase();
        insertState.run(stateId, gameId, countryId, "State " + String.fromCharCode(64 + s), popPerState, Math.floor(popPerState * 0.3), Math.floor(popPerState * 0.7));
      }

      // Players
      const roles = ['PRIME_MINISTER', 'FINANCE_MINISTER', 'MINISTER_INDUSTRY', 'MINISTER_TECH'];
      const prefixes = ['Prime', 'Finance', 'Industry', 'Tech'];
      
      roles.forEach((role, idx) => {
        const pId = "P_" + crypto.randomBytes(4).toString("hex").toUpperCase();
        const token = crypto.randomBytes(8).toString("hex");
        const username = `${code}_${prefixes[idx]}`;
        insertPlayer.run(pId, gameId, countryId, role, username, token, defaultPassword);
      });
      
      // Initialize Country Resources
      const insertCountryRes = db.prepare("INSERT INTO country_resources (countryId, resourceType, stockpile, productionCapacity) VALUES (?, ?, ?, ?)");
      COMPLEX_RESOURCES.forEach(r => {
        insertCountryRes.run(countryId, r.id, 50000, 1000);
      });
    }

    // Initialize Global Resources
    const insertGlobalRes = db.prepare("INSERT INTO global_resources (gameId, resourceType, basePrice, currentPrice) VALUES (?, ?, ?, ?)");
    COMPLEX_RESOURCES.forEach(r => {
      insertGlobalRes.run(gameId, r.id, r.basePrice, r.basePrice);
    });
  });
  
  try {
    transaction();
    loadGameStateFromDB();
    res.json({ success: true, gameId, message: "Game generated with " + teamCount + " teams." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate game: " + String(err) });
  }
});


app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', phase: gameState.phase, connectedClients: clients.size });
});

app.get('/api/state', (req, res) => {
  res.json(getPublicState());
});

// Join with team code and pick role
// Player login via Token
app.post('/api/auth/login', (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ error: "Missing token" });
  
  const player = db.prepare("SELECT * FROM players WHERE token = ?").get(token);
  if (!player) return res.status(401).json({ error: "Invalid token" });
  
  res.json({ success: true, player });
});

// PM invites a Minister
app.post('/api/auth/invite', (req, res) => {
  const { pmToken, ministerName, stateId } = req.body;
  const pm = db.prepare("SELECT * FROM players WHERE token = ?").get(pmToken);
  
  if (!pm || pm.role !== "PRIME_MINISTER") {
    return res.status(403).json({ error: "Only PM can invite ministers" });
  }
  
  const state = db.prepare("SELECT * FROM states WHERE id = ? AND countryId = ?").get(stateId, pm.countryId);
  if (!state) return res.status(400).json({ error: "Invalid state ID for your country" });
  
  // Check if role is taken (naive check for MVP: max 3 ministers)
  const existingMinisters = db.prepare("SELECT count(*) as count FROM players WHERE countryId = ? AND role = 'MINISTER'").get(pm.countryId).count;
  if (existingMinisters >= 3) return res.status(400).json({ error: "Cabinet is full" });
  
  const ministerId = "P_" + crypto.randomBytes(4).toString("hex").toUpperCase();
  const token = crypto.randomBytes(8).toString("hex");
  
  db.prepare("INSERT INTO players (id, gameId, countryId, stateId, role, name, token) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
    ministerId, pm.gameId, pm.countryId, stateId, "MINISTER", ministerName, token
  );
  
  res.json({ success: true, inviteToken: token, message: "Minister invited successfully" });
});

app.post('/api/auth/join', (req, res) => {
  const { teamCode, playerName, role } = req.body;
  if (!teamCode || !playerName || !role) {
    return res.status(400).json({ error: 'Missing required parameters: teamCode, playerName, role' });
  }

  const team = teams.find((t) => t.code.toUpperCase() === teamCode.trim().toUpperCase());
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
  broadcast('STATE_UPDATE');

  return res.json({
    success: true,
    player,
    team,
    gameState,
  });
});

// Game Master login
app.post('/api/auth/gm', (req, res) => {
  const { password } = req.body;
  if (password === 'gm2026' || password === 'admin') {
    return res.json({ success: true, isGm: true });
  }
  return res.status(401).json({ error: 'Invalid Game Master authorization key' });
});

function executeDevelopmentAction(team: any, action: any, role: string) {
  // Deduct costs
  team.actionPoints -= action.costAp;
  team.stats.treasury -= action.costTreasury;
  
  if (action.resourceCost) {
    for (const [resKey, costAmt] of Object.entries(action.resourceCost)) {
        if (typeof costAmt === 'number') {
            team.stats.resources[resKey].stockpile -= costAmt;
        }
    }
  }

  const durationSeconds = action.durationSeconds || 0;
  
  if (durationSeconds === 0) {
    // Instant execution
    if (action.statEffects) {
        for (const [key, value] of Object.entries(action.statEffects)) {
            const statKey = key as keyof CountryStats;
            if (typeof value === 'number') {
                team.stats[statKey] = Math.max(0, team.stats[statKey] + value);
            }
        }
    }
    if (action.taxImpact) {
        for (const [key, value] of Object.entries(action.taxImpact)) {
            const statKey = key as keyof CountryStats;
            if (typeof value === 'number') {
                team.stats[statKey] = Math.max(0, team.stats[statKey] + value);
            }
        }
    }
    if (action.happinessImpact) {
        team.stats.happiness = Math.max(0, Math.min(100, team.stats.happiness + action.happinessImpact));
    }
    if (action.productionEffects) {
        for (const [resKey, addedProd] of Object.entries(action.productionEffects)) {
            if (team.stats.resources[resKey]) {
                team.stats.resources[resKey].production += addedProd;
            }
        }
    }
    if (action.consumptionEffects) {
        for (const [resKey, addedCons] of Object.entries(action.consumptionEffects)) {
            if (team.stats.resources[resKey]) {
                team.stats.resources[resKey].consumption += addedCons;
            }
        }
    }
    team.appliedActionIds.push(action.id);
    if (!team.completedActionIds) team.completedActionIds = [];
    team.completedActionIds.push(action.id);
    
    chatMessages.push({
      id: `act_log_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
      teamId: team.id,
      teamName: team.name,
      playerName: role || 'Cabinet',
      playerRole: role || 'PRIME_MINISTER',
      channel: 'TEAM',
      content: `Enacted policy: ${action.title}. (AP spent: ${action.costAp}, Cost: $${action.costTreasury}B)`,
      timestamp: Date.now(),
    });
  } else {
    // Queue Construction Project
    team.activeProjects = team.activeProjects || [];
    team.activeProjects.push({
      id: `proj_${crypto.randomBytes(4).toString('hex')}`,
      actionId: action.id,
      startTimer: gameState.timerSeconds,
      durationSeconds,
      remainingSeconds: durationSeconds,
    });

    chatMessages.push({
      id: `act_log_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
      teamId: team.id,
      teamName: team.name,
      playerName: role || 'Cabinet',
      playerRole: role || 'PRIME_MINISTER',
      channel: 'TEAM',
      content: `Began construction: ${action.title}. (AP spent: ${action.costAp}, Cost: $${action.costTreasury}B, ETA: ${durationSeconds}s)`,
      timestamp: Date.now(),
    });
  }
}

// Spend action points and budget in Setup Phase
app.post('/api/actions/spend', (req, res) => {
  const { teamId, actionId, role } = req.body;
  const team = teams.find((t) => t.id === teamId);
  if (!team) return res.status(404).json({ error: 'Team not found' });

  const action = DEVELOPMENT_CATALOG.find((a) => a.id === actionId);
  if (!action) return res.status(404).json({ error: 'Action not found' });

  if (team.appliedActionIds.includes(actionId)) {
    return res.status(400).json({ error: 'Action already applied by your nation' });
  }
  
  // Prerequisite validation
  if (action.prerequisites) {
      if (action.prerequisites.minDevLevel && team.developmentLevel < action.prerequisites.minDevLevel) {
          return res.status(400).json({ error: `Requires Development Level ${action.prerequisites.minDevLevel}` });
      }
      if (action.prerequisites.requiredActionIds) {
          const missing = action.prerequisites.requiredActionIds.filter(id => !team.completedActionIds?.includes(id));
          if (missing.length > 0) {
              return res.status(400).json({ error: `Missing prerequisites. You must complete earlier required projects first.` });
          }
      }
      if (action.prerequisites.requireActiveCrisisId && team.activeCrisis?.crisisId !== action.prerequisites.requireActiveCrisisId) {
          return res.status(400).json({ error: 'This directive requires a specific active crisis.' });
      }
  }
  
  // Construction Yard Validation
  if (action.durationSeconds > 0 && action.category !== 'Governance' && action.category !== 'Diplomacy' && action.category !== 'Policy') {
      const activeYardProjects = team.activeProjects?.filter(p => {
          const act = DEVELOPMENT_CATALOG.find(a => a.id === p.actionId);
          return act && act.durationSeconds > 0 && act.category !== 'Governance' && act.category !== 'Diplomacy' && act.category !== 'Policy';
      }).length || 0;
      
      const maxYards = team.constructionYards || 3;
      if (activeYardProjects >= maxYards) {
          return res.status(400).json({ error: `No available Construction Yards (${activeYardProjects}/${maxYards}). Wait for a project to finish.` });
      }
  }

  if (team.actionPoints < action.costAp) {
    return res.status(400).json({ error: 'Insufficient Action Points (AP)' });
  }
  if (action.costTreasury > 0 && team.stats.treasury < action.costTreasury) {
    return res.status(400).json({ error: `Insufficient Treasury reserves. Requires $${action.costTreasury}B.` });
  }

  // PM APPROVAL INTERCEPT
  if (role !== 'PRIME_MINISTER' && (action.requiresPmApproval || action.costTreasury > 0)) {
    if (!team.pendingRequests) team.pendingRequests = [];
    
    // Check if already pending
    const existing = team.pendingRequests.find(r => r.actionId === action.id && r.status === 'PENDING');
    if (existing) {
      return res.status(400).json({ error: 'This action is already pending PM approval.' });
    }

    team.pendingRequests.push({
      id: `req_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
      actionId: action.id,
      proposingRole: role as Role,
      status: 'PENDING',
      requestedAt: Date.now()
    });

    broadcast('STATE_UPDATE');
    return res.json({ success: true, pending: true, message: 'Proposal submitted to Prime Minister.' });
  }

  // Check physical resource costs (if executing directly)
  if (action.resourceCost) {
    for (const [resKey, costAmt] of Object.entries(action.resourceCost)) {
      if (typeof costAmt === 'number') {
        const available = team.stats.resources[resKey]?.stockpile || 0;
        if (available < costAmt) {
            return res.status(400).json({ error: `Insufficient ${resKey} reserve. Requires ${costAmt}.` });
        }
      }
    }
  }

  executeDevelopmentAction(team, action, role);

  broadcast('STATE_UPDATE');
  res.json({ success: true, team });
});

app.post('/api/pm/resolve-request', (req, res) => {
  const { teamId, pmToken, requestId, approved } = req.body;
  const team = teams.find(t => t.id === teamId);
  if (!team) return res.status(404).json({ error: 'Team not found' });

  // Verify PM
  const player = db.prepare("SELECT * FROM players WHERE token = ?").get(pmToken) as any;
  if (!player || player.countryId !== teamId || player.role !== 'PRIME_MINISTER') {
    return res.status(403).json({ error: 'Unauthorized PM token.' });
  }

  const reqObj = team.pendingRequests?.find(r => r.id === requestId);
  if (!reqObj || reqObj.status !== 'PENDING') {
    return res.status(400).json({ error: 'Invalid or already resolved request.' });
  }

  const action = DEVELOPMENT_CATALOG.find(a => a.id === reqObj.actionId);
  if (!action) return res.status(404).json({ error: 'Action not found' });

  if (!approved) {
    reqObj.status = 'REJECTED';
    broadcast('STATE_UPDATE');
    return res.json({ success: true });
  }

  // If approved, re-verify costs since state might have changed while pending
  if (team.actionPoints < action.costAp) return res.status(400).json({ error: 'Insufficient AP' });
  if (action.costTreasury > 0 && team.stats.treasury < action.costTreasury) return res.status(400).json({ error: 'Insufficient Treasury' });
  if (action.resourceCost) {
    for (const [resKey, costAmt] of Object.entries(action.resourceCost)) {
      if (typeof costAmt === 'number' && (team.stats.resources[resKey]?.stockpile || 0) < costAmt) {
          return res.status(400).json({ error: `Insufficient ${resKey}` });
      }
    }
  }

  executeDevelopmentAction(team, action, reqObj.proposingRole);
  reqObj.status = 'APPROVED';
  
  broadcast('STATE_UPDATE');
  res.json({ success: true });
});

// Enact Layer 2 Operational Action
app.post('/api/actions/operate', (req, res) => {
  const { teamId, actionId, token } = req.body;
  const team = teams.find(t => t.id === teamId);
  if (!team) return res.status(404).json({ error: 'Team not found' });

  const player = db.prepare("SELECT * FROM players WHERE token = ?").get(token) as any;
  if (!player || player.countryId !== teamId) {
    return res.status(403).json({ error: 'Unauthorized player token.' });
  }

  const action = OPERATIONAL_ACTIONS.find(a => a.id === actionId);
  if (!action) return res.status(400).json({ error: 'Invalid operational action' });
  
  if (action.role !== 'ANY' && player.role !== action.role && player.role !== 'PRIME_MINISTER') {
      return res.status(403).json({ error: `Requires ${action.role} authority.` });
  }

  // Validate Costs
  if (action.cost.treasury && team.stats.treasury < action.cost.treasury) {
    return res.status(400).json({ error: `Insufficient Treasury. Requires $${action.cost.treasury}B.` });
  }
  if (action.cost.ap && team.actionPoints < action.cost.ap) {
    return res.status(400).json({ error: `Insufficient AP. Requires ${action.cost.ap} AP.` });
  }
  if (action.cost.resources) {
    for (const [resKey, costAmt] of Object.entries(action.cost.resources)) {
        if (!team.stats.resources[resKey] || team.stats.resources[resKey].stockpile < costAmt) {
            return res.status(400).json({ error: `Insufficient ${resKey}. Requires ${costAmt}.` });
        }
    }
  }

  // Deduct Costs
  if (action.cost.treasury) team.stats.treasury -= action.cost.treasury;
  if (action.cost.ap) team.actionPoints -= action.cost.ap;
  if (action.cost.resources) {
    for (const [resKey, costAmt] of Object.entries(action.cost.resources)) {
        team.stats.resources[resKey].stockpile -= costAmt;
    }
  }

  // Apply Effects
  if (action.effect.stats) {
    for (const [statKey, val] of Object.entries(action.effect.stats)) {
        const key = statKey as keyof CountryStats;
        if (typeof team.stats[key] === 'number') {
            (team.stats[key] as number) += val;
        }
    }
  }
  if (action.effect.resources) {
    for (const [resKey, val] of Object.entries(action.effect.resources)) {
        if (team.stats.resources[resKey]) {
            team.stats.resources[resKey].stockpile += val;
        }
    }
  }
  if (action.effect.production) {
    for (const [resKey, val] of Object.entries(action.effect.production)) {
        if (team.stats.resources[resKey]) {
            team.stats.resources[resKey].production += val;
        }
    }
  }
  if (action.effect.consumption) {
    for (const [resKey, val] of Object.entries(action.effect.consumption)) {
        if (team.stats.resources[resKey]) {
            team.stats.resources[resKey].consumption += val;
        }
    }
  }

  // Cooldown Management (Future enhancement: Add robust cooldown array to Team)
  // For now, we'll log it directly to chat.

  chatMessages.push({
    id: `op_log_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
    teamId: team.id,
    teamName: team.name,
    playerName: player.name,
    playerRole: player.role,
    channel: 'TEAM',
    content: `⚡ OPERATIONAL DIRECTIVE ENACTED: ${action.title}.`,
    timestamp: Date.now(),
  });

  broadcast('STATE_UPDATE');
  res.json({ success: true, team });
});

// Update Domestic Policy (Taxes & Welfare)
app.post('/api/team/taxes/update', (req, res) => {
  const { teamId, incomeTax, corporateTax, welfareSubsidy, pmToken } = req.body;
  const team = teams.find(t => t.id === teamId);
  if (!team) return res.status(404).json({ error: 'Team not found' });

  const player = db.prepare("SELECT * FROM players WHERE token = ?").get(pmToken) as any;
  if (!player || player.role !== 'PRIME_MINISTER' || player.countryId !== teamId) {
    return res.status(403).json({ error: 'Only the Prime Minister can adjust domestic policy.' });
  }

  if (incomeTax !== undefined) team.stats.incomeTax = Math.max(0, Math.min(60, Number(incomeTax)));
  if (corporateTax !== undefined) team.stats.corporateTax = Math.max(0, Math.min(60, Number(corporateTax)));
  if (welfareSubsidy !== undefined) team.stats.welfareSubsidy = Math.max(0, Number(welfareSubsidy));

  // Recalculate average tax rate
  team.stats.taxRate = (team.stats.incomeTax + team.stats.corporateTax) / 2;

  // Log to chat
  chatMessages.push({
    id: `tax_update_${Date.now()}`,
    teamId: team.id,
    teamName: team.name,
    playerName: player.name,
    playerRole: 'PRIME_MINISTER',
    channel: 'TEAM',
    content: `⚖️ Domestic Policy Updated: Income Tax (${team.stats.incomeTax}%), Corporate Tax (${team.stats.corporateTax}%), Welfare Budget ($${team.stats.welfareSubsidy}B).`,
    timestamp: Date.now(),
  });

  broadcast('STATE_UPDATE');
  res.json({ success: true, stats: team.stats });
});

// Respond to an active Crisis (General, Zonal, World)
app.post('/api/crisis/respond', (req, res) => {
  const { teamId, crisisId, optionId, role } = req.body;
  const team = teams.find((t) => t.id === teamId);
  if (!team) return res.status(404).json({ error: 'Team not found' });

  if (!team.activeCrisis || team.activeCrisis.crisisId !== crisisId) {
    return res.status(400).json({ error: 'No matching active crisis for this team' });
  }

  // Find crisis definition
  const crisisDef =
    GENERAL_CRISES_POOL.find((c) => c.id === crisisId) ||
    ZONAL_CRISES_POOL.find((c) => c.id === crisisId) ||
    (crisisId === WORLD_THREAT_CRISIS.id ? WORLD_THREAT_CRISIS : null);

  if (!crisisDef) return res.status(404).json({ error: 'Crisis definition not found' });

  const option = crisisDef.responseOptions.find((o) => o.id === optionId);
  if (!option) return res.status(404).json({ error: 'Response option not found' });

  if (team.stats.treasury < option.costTreasury) {
    return res.status(400).json({ error: `Insufficient Treasury ($${team.stats.treasury}B vs $${option.costTreasury}B needed)` });
  }

  // Deduct treasury
  team.stats.treasury -= option.costTreasury;

  // Deduct any extra stat cost
  if (option.costStat) {
    for (const [k, v] of Object.entries(option.costStat)) {
      const sk = k as keyof CountryStats;
      if (typeof v === 'number') {
        team.stats[sk] = Math.max(0, team.stats[sk] + v);
      }
    }
  }

  // Deduct any physical resource costs
  if (option.costResource) {
    // First, check if we have enough
    for (const [resKey, costAmt] of Object.entries(option.costResource)) {
      if (typeof costAmt === 'number') {
        const available = team.stats.resources[resKey]?.stockpile || 0;
        if (available < costAmt) {
            return res.status(400).json({ error: `Insufficient ${resKey} (${Math.floor(available)} vs ${costAmt} needed)` });
        }
      }
    }
    // Deduct
    for (const [resKey, costAmt] of Object.entries(option.costResource)) {
        if (typeof costAmt === 'number') {
            team.stats.resources[resKey].stockpile -= costAmt;
        }
    }
  }

  // Apply recovery to reverse penalties
  for (const [k, v] of Object.entries(option.recovery)) {
    const sk = k as keyof CountryStats;
    if (typeof v === 'number') {
      team.stats[sk] = Math.max(0, Math.min(100, team.stats[sk] + v));
      if (sk === 'gdp' || sk === 'treasury') {
        team.stats[sk] = Math.max(0, team.stats[sk]);
      }
    }
  }

  // Mark crisis resolved
  team.activeCrisis.isResolved = true;
  team.activeCrisis.chosenResponseId = optionId;
  team.activeCrisis.resolvedAt = Date.now();
  team.activeCrisis.mitigationRate = option.mitigationRate;
  team.resolvedCrises.push(crisisId);
  team.crisisMitigatedCount += 1;

  chatMessages.push({
    id: `crisis_res_${Date.now()}`,
    teamId: team.id,
    teamName: team.name,
    playerName: role || 'Minister',
    playerRole: role || 'PRIME_MINISTER',
    channel: 'GLOBAL',
    content: `🚨 ${team.name} successfully executed crisis countermeasure: "${option.title}" (${option.mitigationRate}% mitigation).`,
    timestamp: Date.now(),
    isAnnouncement: true,
  });

  broadcast('STATE_UPDATE');
  res.json({ success: true, team });
});

// Propose a Trade (Zonal / Inter-team)
app.post('/api/trade/create', (req, res) => {
  const { fromTeamId, toTeamId, offered, requested, role } = req.body;
  const fromTeam = teams.find((t) => t.id === fromTeamId);
  const toTeam = teams.find((t) => t.id === toTeamId);

  if (!fromTeam || !toTeam) return res.status(404).json({ error: 'One or both teams not found' });

  // Check if an embargo exists
  const embargo = gameState.treaties.find(t => 
    t.type === 'EMBARGO' && t.status === 'ACTIVE' &&
    ((t.fromTeamId === fromTeam.id && t.toTeamId === toTeam.id) || 
     (t.fromTeamId === toTeam.id && t.toTeamId === fromTeam.id))
  );

  if (embargo) {
    return res.status(403).json({ error: 'Trade blocked: An active trade embargo exists between these nations.' });
  }

  // Validate fromTeam has what they offer
  for (const [k, v] of Object.entries(offered || {})) {
    const sk = k as keyof CountryStats;
    const amount = Number(v) || 0;
    if (amount > 0 && fromTeam.stats[sk] < amount) {
      return res.status(400).json({ error: `Not enough ${sk} to offer (${fromTeam.stats[sk]} available vs ${amount} offered)` });
    }
  }

  const trade: TradeOffer = {
    id: `trade_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    fromTeamId,
    fromTeamName: fromTeam.name,
    toTeamId,
    toTeamName: toTeam.name,
    giverRole: role || 'PRIME_MINISTER',
    offered: offered || {},
    requested: requested || {},
    status: 'PENDING',
    createdAt: Date.now(),
  };

  trades.unshift(trade);

  chatMessages.push({
    id: `trade_msg_${Date.now()}`,
    teamId: fromTeam.id,
    teamName: fromTeam.name,
    playerName: 'Trade Envoy',
    playerRole: 'PRIME_MINISTER',
    channel: 'ZONE',
    zoneId: fromTeam.zoneId,
    content: `📜 Bilateral Trade Proposal submitted to ${toTeam.name}.`,
    timestamp: Date.now(),
  });

  broadcast('STATE_UPDATE');
  res.json({ success: true, trade });
});

// Accept / Decline trade
app.post('/api/trade/respond', (req, res) => {
  const { tradeId, accept, teamId } = req.body;
  const trade = trades.find((t) => t.id === tradeId);
  if (!trade) return res.status(404).json({ error: 'Trade not found' });

  if (trade.status !== 'PENDING') {
    return res.status(400).json({ error: `Trade already ${trade.status.toLowerCase()}` });
  }

  if (trade.toTeamId !== teamId) {
    return res.status(403).json({ error: 'Only the recipient nation can accept or decline' });
  }

  const fromTeam = teams.find((t) => t.id === trade.fromTeamId);
  const toTeam = teams.find((t) => t.id === trade.toTeamId);

  if (!fromTeam || !toTeam) return res.status(404).json({ error: 'Teams not found' });

  if (!accept) {
    trade.status = 'DECLINED';
    trade.resolvedAt = Date.now();
    broadcast('STATE_UPDATE');
    return res.json({ success: true, trade });
  }

  // Verify toTeam has the requested stats
  for (const [k, v] of Object.entries(trade.requested || {})) {
    const sk = k as keyof CountryStats;
    const amount = Number(v) || 0;
    if (amount > 0 && toTeam.stats[sk] < amount) {
      return res.status(400).json({ error: `Your nation lacks sufficient ${sk} to fulfill this trade agreement.` });
    }
  }

  // Verify fromTeam still has offered stats
  for (const [k, v] of Object.entries(trade.offered || {})) {
    const sk = k as keyof CountryStats;
    const amount = Number(v) || 0;
    if (amount > 0 && fromTeam.stats[sk] < amount) {
      return res.status(400).json({ error: `${fromTeam.name} no longer has sufficient ${sk} available.` });
    }
  }

  // Execute trade transfer
  for (const [k, v] of Object.entries(trade.offered || {})) {
    const sk = k as keyof CountryStats;
    const amount = Number(v) || 0;
    if (amount > 0) {
      fromTeam.stats[sk] -= amount;
      toTeam.stats[sk] += amount;
    }
  }

  for (const [k, v] of Object.entries(trade.requested || {})) {
    const sk = k as keyof CountryStats;
    const amount = Number(v) || 0;
    if (amount > 0) {
      toTeam.stats[sk] -= amount;
      fromTeam.stats[sk] += amount;
    }
  }

  trade.status = 'ACCEPTED';
  trade.resolvedAt = Date.now();
  fromTeam.successfulTradesCount += 1;
  toTeam.successfulTradesCount += 1;

  chatMessages.push({
    id: `trade_done_${Date.now()}`,
    teamId: toTeam.id,
    teamName: toTeam.name,
    playerName: 'Treaty Chamber',
    playerRole: 'PRIME_MINISTER',
    channel: 'GLOBAL',
    content: `🤝 Bilateral Trade Accord ratified between ${fromTeam.name} and ${toTeam.name}. Resources transferred.`,
    timestamp: Date.now(),
    isAnnouncement: true,
  });

  broadcast('STATE_UPDATE');
  res.json({ success: true, trade });
});

// ==========================================
// DIPLOMACY / TREATIES
// ==========================================

app.post('/api/treaty/propose', (req, res) => {
  const { type, fromTeamId, toTeamId } = req.body;
  const fromTeam = teams.find((t) => t.id === fromTeamId);
  const toTeam = teams.find((t) => t.id === toTeamId);

  if (!fromTeam || !toTeam) return res.status(404).json({ error: 'Teams not found' });
  if (fromTeam.id === toTeam.id) return res.status(400).json({ error: 'Cannot propose treaty to yourself' });

  // Check if active or pending treaty of same type exists
  const exists = gameState.treaties.find(t => 
    t.type === type && t.status !== 'REJECTED' && t.status !== 'CANCELLED' &&
    ((t.fromTeamId === fromTeam.id && t.toTeamId === toTeam.id) || 
     (t.fromTeamId === toTeam.id && t.toTeamId === fromTeam.id))
  );

  if (exists) {
    return res.status(400).json({ error: `A ${type} treaty already exists or is pending between these nations.` });
  }

  const newTreaty: Treaty = {
    id: `treaty_${crypto.randomBytes(4).toString('hex')}`,
    type: type as TreatyType,
    fromTeamId: fromTeam.id,
    fromTeamName: fromTeam.name,
    toTeamId: toTeam.id,
    toTeamName: toTeam.name,
    status: 'PENDING',
    createdAt: Date.now(),
  };

  gameState.treaties.push(newTreaty);
  
  chatMessages.push({
    id: `treaty_prop_${Date.now()}`,
    teamId: toTeam.id,
    teamName: toTeam.name,
    playerName: 'Foreign Ministry',
    playerRole: 'PRIME_MINISTER',
    channel: 'TEAM',
    content: `📜 ${fromTeam.name} has proposed a formal ${type} Treaty. Awaiting Prime Minister ratification.`,
    timestamp: Date.now(),
  });

  broadcast('STATE_UPDATE');
  res.json({ success: true, treaty: newTreaty });
});

app.post('/api/treaty/respond', (req, res) => {
  const { treatyId, accept, teamId } = req.body;
  const treaty = gameState.treaties.find((t) => t.id === treatyId);
  if (!treaty) return res.status(404).json({ error: 'Treaty not found' });

  if (treaty.status !== 'PENDING') {
    return res.status(400).json({ error: `Treaty already ${treaty.status.toLowerCase()}` });
  }

  if (treaty.toTeamId !== teamId) {
    return res.status(403).json({ error: 'Only the recipient nation can accept or decline' });
  }

  if (!accept) {
    treaty.status = 'REJECTED';
    broadcast('STATE_UPDATE');
    return res.json({ success: true, treaty });
  }

  treaty.status = 'ACTIVE';

  chatMessages.push({
    id: `treaty_done_${Date.now()}`,
    teamId: 'system',
    teamName: 'UN Diplomatic Corps',
    playerName: 'Global Registry',
    playerRole: 'GM',
    channel: 'GLOBAL',
    content: `📜 Historic ${treaty.type} Treaty ratified between ${treaty.fromTeamName} and ${treaty.toTeamName}.`,
    timestamp: Date.now(),
    isAnnouncement: true,
  });

  broadcast('STATE_UPDATE');
  res.json({ success: true, treaty });
});

app.post('/api/treaty/embargo', (req, res) => {
  const { fromTeamId, toTeamId } = req.body;
  const fromTeam = teams.find((t) => t.id === fromTeamId);
  const toTeam = teams.find((t) => t.id === toTeamId);

  if (!fromTeam || !toTeam) return res.status(404).json({ error: 'Teams not found' });
  if (fromTeam.id === toTeam.id) return res.status(400).json({ error: 'Cannot embargo yourself' });

  const exists = gameState.treaties.find(t => 
    t.type === 'EMBARGO' && t.status === 'ACTIVE' &&
    t.fromTeamId === fromTeam.id && t.toTeamId === toTeam.id
  );

  if (exists) {
    return res.status(400).json({ error: 'Embargo already active against this nation.' });
  }

  // Cancel any active alliances or pacts between these two
  gameState.treaties.forEach(t => {
    if ((t.type === 'ALLIANCE' || t.type === 'NON_AGGRESSION') && t.status === 'ACTIVE' &&
        ((t.fromTeamId === fromTeam.id && t.toTeamId === toTeam.id) || 
         (t.fromTeamId === toTeam.id && t.toTeamId === fromTeam.id))) {
      t.status = 'CANCELLED';
    }
  });

  const newTreaty: Treaty = {
    id: `embargo_${crypto.randomBytes(4).toString('hex')}`,
    type: 'EMBARGO',
    fromTeamId: fromTeam.id,
    fromTeamName: fromTeam.name,
    toTeamId: toTeam.id,
    toTeamName: toTeam.name,
    status: 'ACTIVE',
    createdAt: Date.now(),
  };

  gameState.treaties.push(newTreaty);

  // Auto-decline any pending trades between them
  trades.forEach(tr => {
    if (tr.status === 'PENDING' && 
       ((tr.fromTeamId === fromTeam.id && tr.toTeamId === toTeam.id) ||
        (tr.fromTeamId === toTeam.id && tr.toTeamId === fromTeam.id))) {
      tr.status = 'DECLINED';
      tr.resolvedAt = Date.now();
    }
  });

  chatMessages.push({
    id: `embargo_done_${Date.now()}`,
    teamId: 'system',
    teamName: 'UN Security Council',
    playerName: 'Trade Monitor',
    playerRole: 'GM',
    channel: 'GLOBAL',
    content: `🚨 TRADE EMBARGO: ${fromTeam.name} has placed a unilateral trade embargo on ${toTeam.name}. All existing alliances and pending trades between them are voided.`,
    timestamp: Date.now(),
    isAnnouncement: true,
  });

  broadcast('STATE_UPDATE');
  res.json({ success: true, treaty: newTreaty });
});

// Direct Aid transfer (costs resources, helps affected team)
app.post('/api/aid/send', (req, res) => {
  const { fromTeamId, toTeamId, statType, amount } = req.body;
  const fromTeam = teams.find((t) => t.id === fromTeamId);
  const toTeam = teams.find((t) => t.id === toTeamId);
  const numAmount = Number(amount);

  if (!fromTeam || !toTeam) return res.status(404).json({ error: 'Teams not found' });
  if (numAmount <= 0) return res.status(400).json({ error: 'Amount must be greater than 0' });

  const sk = statType as keyof CountryStats;
  if (!fromTeam.stats[sk] || fromTeam.stats[sk] < numAmount) {
    return res.status(400).json({ error: `Insufficient ${sk} available to dispatch aid.` });
  }

  fromTeam.stats[sk] -= numAmount;
  toTeam.stats[sk] = Math.min(100, toTeam.stats[sk] + numAmount);
  if (sk === 'treasury' || sk === 'gdp') {
    toTeam.stats[sk] = toTeam.stats[sk] + numAmount;
  }

  fromTeam.aidGiven += numAmount;
  toTeam.aidReceived += numAmount;
  fromTeam.stats.happiness = Math.min(100, fromTeam.stats.happiness + 2); // Goodwill reward

  chatMessages.push({
    id: `aid_${Date.now()}`,
    teamId: fromTeam.id,
    teamName: fromTeam.name,
    playerName: 'Humanitarian Corps',
    playerRole: 'PRIME_MINISTER',
    channel: 'GLOBAL',
    content: `🕊️ ${fromTeam.name} dispatched emergency humanitarian aid (${numAmount} ${sk}) to ${toTeam.name}!`,
    timestamp: Date.now(),
    isAnnouncement: true,
  });

  broadcast('STATE_UPDATE');
  res.json({ success: true, fromTeam, toTeam });
});

// Contribute to World Threat Global Fund
app.post('/api/world/contribute', (req, res) => {
  const { teamId, treasuryAmount, techAmount, energyAmount } = req.body;
  const team = teams.find((t) => t.id === teamId);
  if (!team) return res.status(404).json({ error: 'Team not found' });

  const tAmount = Number(treasuryAmount) || 0;
  const tech = Number(techAmount) || 0;
  const energy = Number(energyAmount) || 0;

  if (tAmount > 0 && team.stats.treasury < tAmount) {
    return res.status(400).json({ error: `Not enough Treasury ($${team.stats.treasury}B available)` });
  }
  if (tech > 0 && team.stats.technology < tech) {
    return res.status(400).json({ error: `Not enough Technology (${team.stats.technology} available)` });
  }
  if (energy > 0 && team.stats.energy < energy) {
    return res.status(400).json({ error: `Not enough Energy (${team.stats.energy} available)` });
  }

  // Deduct
  if (tAmount > 0) {
    team.stats.treasury -= tAmount;
    gameState.globalFund += tAmount;
    team.globalFundContribution += tAmount;
    // Threat reduction: $10B reduces threat meter by 1%
    const threatReduction = (tAmount / 10) * 1.0;
    gameState.threatMeter = Math.max(0, Number((gameState.threatMeter - threatReduction).toFixed(1)));
  }

  if (tech > 0) {
    team.stats.technology -= tech;
    gameState.threatMeter = Math.max(0, Number((gameState.threatMeter - (tech * 0.8)).toFixed(1)));
  }

  if (energy > 0) {
    team.stats.energy -= energy;
    gameState.threatMeter = Math.max(0, Number((gameState.threatMeter - (energy * 0.6)).toFixed(1)));
  }

  chatMessages.push({
    id: `wf_${Date.now()}`,
    teamId: team.id,
    teamName: team.name,
    playerName: 'Prime Minister',
    playerRole: 'PRIME_MINISTER',
    channel: 'GLOBAL',
    content: `🌍 ${team.name} contributed $${tAmount}B to the UN Global Threat Defense Fund. Threat Meter now at ${gameState.threatMeter}%.`,
    timestamp: Date.now(),
    isAnnouncement: true,
  });

  broadcast('STATE_UPDATE');
  res.json({ success: true, team, gameState });
});

// Vote on World Council Resolutions
app.post('/api/world/vote', (req, res) => {
  const { teamId, resolutionId, vote } = req.body;
  const team = teams.find((t) => t.id === teamId);
  if (!team) return res.status(404).json({ error: 'Team not found' });

  const resolution = resolutions.find((r) => r.id === resolutionId);
  if (!resolution) return res.status(404).json({ error: 'Resolution not found' });

  if (resolution.status !== 'PROPOSED') {
    return res.status(400).json({ error: `Resolution is already ${resolution.status.toLowerCase()}` });
  }

  // Remove existing vote if any
  resolution.votesFor = resolution.votesFor.filter((id) => id !== teamId);
  resolution.votesAgainst = resolution.votesAgainst.filter((id) => id !== teamId);

  if (vote === 'FOR') {
    resolution.votesFor.push(teamId);
  } else {
    resolution.votesAgainst.push(teamId);
  }

  // Check majority (> 50% of teams)
  const majorityNeeded = Math.floor(teams.length / 2) + 1;
  if (resolution.votesFor.length >= majorityNeeded) {
    // Check if enough global fund
    if (gameState.globalFund >= resolution.requiredGlobalFund) {
      resolution.status = 'PASSED';
      gameState.globalFund -= resolution.requiredGlobalFund;
      gameState.threatMeter = Math.max(0, gameState.threatMeter - resolution.threatReduction);

      // Apply bonuses to all nations
      teams.forEach((t) => {
        for (const [k, v] of Object.entries(resolution.bonusStatAll)) {
          const sk = k as keyof CountryStats;
          if (typeof v === 'number') {
            t.stats[sk] = Math.min(100, t.stats[sk] + v);
          }
        }
      });

      chatMessages.push({
        id: `res_pass_${Date.now()}`,
        teamId: 'UN_COUNCIL',
        teamName: 'UN General Assembly',
        playerName: 'Secretary General',
        playerRole: 'GM',
        channel: 'GLOBAL',
        content: `🏛️ RESOLUTION PASSED: "${resolution.title}"! Deployed with $${resolution.requiredGlobalFund}B. Threat dropped by -${resolution.threatReduction}%!`,
        timestamp: Date.now(),
        isAnnouncement: true,
      });
    }
  } else if (resolution.votesAgainst.length >= majorityNeeded) {
    resolution.status = 'REJECTED';
  }

  broadcast('STATE_UPDATE');
  res.json({ success: true, resolution, gameState });
});

// Chat message
app.post('/api/chat/send', (req, res) => {
  const { teamId, teamName, playerName, playerRole, channel, zoneId, targetTeamId, content } = req.body;
  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Message content cannot be empty' });
  }

  const msg: ChatMessage = {
    id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    teamId: teamId || 'system',
    teamName: teamName || 'Command',
    playerName: playerName || 'Officer',
    playerRole: playerRole || 'PRIME_MINISTER',
    channel: channel || 'GLOBAL',
    zoneId,
    targetTeamId,
    content: content.trim(),
    timestamp: Date.now(),
  };

  chatMessages.push(msg);
  broadcast('CHAT_UPDATE', msg);
  res.json({ success: true, message: msg });
});

export function transitionToPhase(newPhase: GamePhase) {
  if (!PHASE_DURATIONS[newPhase]) return;

  gameState.phase = newPhase;
  gameState.timerSeconds = PHASE_DURATIONS[newPhase];
  if (newPhase === 'FINAL_SCORING') {
    gameState.isTimerRunning = false;
  }

  if (newPhase === 'GENERAL_CRISIS') {
    const shuffledPool = [...GENERAL_CRISES_POOL].sort(() => 0.5 - Math.random());
    teams.forEach((t, idx) => {
      const def = shuffledPool[idx % shuffledPool.length];
      if (!def) return;
      t.activeCrisis = {
        crisisId: def.id,
        title: def.title,
        briefing: def.briefing,
        relevantRole: def.relevantRole,
        category: 'General',
        assignedAt: Date.now(),
        isResolved: false,
        penalties: def.penalties,
        activePenalties: def.penalties,
        mitigationRate: 0,
      };
      for (const [k, v] of Object.entries(def.penalties)) {
        const sk = k as keyof CountryStats;
        if (typeof v === 'number') {
          t.stats[sk] = Math.max(0, t.stats[sk] + v);
        }
      }
    });
    gameState.announcement = '⚠️ Phase 2: National Emergencies. Convene your cabinet and execute countermeasures!';
  } else if (newPhase === 'ZONAL_CRISIS') {
    const zones = ['zone_a', 'zone_b', 'zone_c'];
    const affectedZones = zones.sort(() => 0.5 - Math.random()).slice(0, 2);
    const zonalCrisis = ZONAL_CRISES_POOL[Math.floor(Math.random() * ZONAL_CRISES_POOL.length)];

    affectedZones.forEach((zId) => {
      gameState.activeZonalCrises[zId] = {
        crisisId: zonalCrisis.id,
        title: zonalCrisis.title,
        briefing: zonalCrisis.briefing,
        relevantRole: zonalCrisis.relevantRole,
        category: 'Zonal',
        assignedAt: Date.now(),
        isResolved: false,
        penalties: zonalCrisis.penalties,
        activePenalties: zonalCrisis.penalties,
        mitigationRate: 0,
      };

      teams.filter((t) => t.zoneId === zId).forEach((t) => {
        t.activeCrisis = deepClone(gameState.activeZonalCrises[zId]);
        for (const [k, v] of Object.entries(zonalCrisis.penalties)) {
          const sk = k as keyof CountryStats;
          if (typeof v === 'number') {
            t.stats[sk] = Math.max(0, t.stats[sk] + v);
          }
        }
      });
    });

    gameState.announcement = `🌊 Phase 3: Zonal Crisis declared! Zones ${affectedZones.join(', ')} impacted by "${zonalCrisis.title}". In-zone trade and foreign aid open!`;
  } else if (newPhase === 'WORLD_THREAT') {
    gameState.threatMeter = 80;
    teams.forEach((t) => {
      t.activeCrisis = {
        crisisId: WORLD_THREAT_CRISIS.id,
        title: WORLD_THREAT_CRISIS.title,
        briefing: WORLD_THREAT_CRISIS.briefing,
        relevantRole: WORLD_THREAT_CRISIS.relevantRole,
        category: 'World',
        assignedAt: Date.now(),
        isResolved: false,
        penalties: WORLD_THREAT_CRISIS.penalties,
        activePenalties: WORLD_THREAT_CRISIS.penalties,
        mitigationRate: 0,
      };
    });
    gameState.announcement = '🔥 Phase 4: Planetary World Threat. Global Threat Meter at 80%! Prime Ministers report to the Global Council!';
  } else if (newPhase === 'FINAL_SCORING') {
    gameState.showLeaderboard = true;
    gameState.announcement = '🏆 Phase 5: Final Scoring & Awards Reveal. Review historical stats and national achievements.';
  }
}

// --- GAME MASTER (ADMIN) ENDPOINTS ---

// Phase change
app.post('/api/gm/phase', (req, res) => {
  const { phase } = req.body;
  if (!phase || !PHASE_DURATIONS[phase as GamePhase]) {
    return res.status(400).json({ error: 'Invalid phase requested' });
  }
  
  transitionToPhase(phase as GamePhase);
  broadcast('STATE_UPDATE');
  res.json({ success: true, gameState });
});

// Timer control
app.post('/api/gm/timer', (req, res) => {
  const { action, seconds } = req.body;
  if (action === 'START') {
    gameState.isTimerRunning = true;
  } else if (action === 'PAUSE') {
    gameState.isTimerRunning = false;
  } else if (action === 'RESET') {
    gameState.isTimerRunning = false;
    gameState.timerSeconds = PHASE_DURATIONS[gameState.phase] || 1200;
  } else if (action === 'SET' && typeof seconds === 'number') {
    gameState.timerSeconds = seconds;
  }

  broadcast('STATE_UPDATE');
  res.json({ success: true, gameState });
});

// Stat Override
app.post('/api/gm/stats/override', (req, res) => {
  const { teamId, stats } = req.body;
  const team = teams.find((t) => t.id === teamId);
  if (!team) return res.status(404).json({ error: 'Team not found' });

  for (const [k, v] of Object.entries(stats || {})) {
    const sk = k as keyof CountryStats;
    if (typeof v === 'number') {
      team.stats[sk] = v;
    }
  }

  broadcast('STATE_UPDATE');
  res.json({ success: true, team });
});

// Threat meter override
app.post('/api/gm/threat/set', (req, res) => {
  const { threatMeter } = req.body;
  gameState.threatMeter = Math.max(0, Math.min(100, Number(threatMeter)));
  broadcast('STATE_UPDATE');
  res.json({ success: true, gameState });
});

// Force assign crisis
app.post('/api/gm/crisis/assign', (req, res) => {
  const { teamId, crisisId } = req.body;
  const team = teams.find((t) => t.id === teamId);
  if (!team) return res.status(404).json({ error: 'Team not found' });

  const def =
    GENERAL_CRISES_POOL.find((c) => c.id === crisisId) ||
    ZONAL_CRISES_POOL.find((c) => c.id === crisisId) ||
    WORLD_THREAT_CRISIS;

  team.activeCrisis = {
    crisisId: def.id,
    title: def.title,
    briefing: def.briefing,
    relevantRole: def.relevantRole,
    category: def.category,
    assignedAt: Date.now(),
    isResolved: false,
    penalties: def.penalties,
    activePenalties: def.penalties,
    resourceConsumptionModifiers: def.resourceConsumptionModifiers || {},
    mitigationRate: 0,
  };

  // 1. Stat Penalties
  for (const [k, v] of Object.entries(def.penalties)) {
    const sk = k as keyof CountryStats;
    if (typeof v === 'number') {
      team.stats[sk] = Math.max(0, team.stats[sk] + v);
    }
  }

  // 2. Immediate Physical Resource Penalties
  if (def.resourcePenalties) {
    for (const [resKey, v] of Object.entries(def.resourcePenalties)) {
      if (typeof v === 'number' && team.stats.resources[resKey]) {
        // Penalty is usually negative, meaning we lose stockpile
        team.stats.resources[resKey].stockpile += v; 
        if (team.stats.resources[resKey].stockpile < 0) {
            team.stats.resources[resKey].stockpile = 0;
        }
      }
    }
  }

  broadcast('STATE_UPDATE');
  res.json({ success: true, team });
});

// Trade Adjudication (Approve / Veto)
app.post('/api/gm/trade/adjudicate', (req, res) => {
  const { tradeId, action } = req.body;
  const trade = trades.find((t) => t.id === tradeId);
  if (!trade) return res.status(404).json({ error: 'Trade not found' });

  if (action === 'VETO') {
    trade.status = 'VETOED';
    trade.resolvedAt = Date.now();
  } else if (action === 'APPROVE' && trade.status === 'PENDING') {
    // Force execute trade
    const fromTeam = teams.find((t) => t.id === trade.fromTeamId);
    const toTeam = teams.find((t) => t.id === trade.toTeamId);
    if (fromTeam && toTeam) {
      for (const [k, v] of Object.entries(trade.offered || {})) {
        const sk = k as keyof CountryStats;
        const amount = Number(v) || 0;
        fromTeam.stats[sk] -= amount;
        toTeam.stats[sk] += amount;
      }
      for (const [k, v] of Object.entries(trade.requested || {})) {
        const sk = k as keyof CountryStats;
        const amount = Number(v) || 0;
        toTeam.stats[sk] -= amount;
        fromTeam.stats[sk] += amount;
      }
      trade.status = 'ACCEPTED';
      trade.resolvedAt = Date.now();
      fromTeam.successfulTradesCount += 1;
      toTeam.successfulTradesCount += 1;
    }
  }

  broadcast('STATE_UPDATE');
  res.json({ success: true, trade });
});

// Leaderboard visibility toggle
app.post('/api/gm/leaderboard/toggle', (req, res) => {
  const { showLeaderboard } = req.body;
  gameState.showLeaderboard = typeof showLeaderboard === 'boolean' ? showLeaderboard : !gameState.showLeaderboard;
  broadcast('STATE_UPDATE');
  res.json({ success: true, showLeaderboard: gameState.showLeaderboard });
});

// Broadcast GM announcement
app.post('/api/gm/announcement', (req, res) => {
  const { text } = req.body;
  gameState.announcement = text;
  if (text) {
    chatMessages.push({
      id: `gm_ann_${Date.now()}`,
      teamId: 'system',
      teamName: 'UN Command',
      playerName: 'Game Master',
      playerRole: 'GM',
      channel: 'GLOBAL',
      content: `📢 [GLOBAL DIRECTIVE]: ${text}`,
      timestamp: Date.now(),
      isAnnouncement: true,
    });
  }
  broadcast('STATE_UPDATE');
  res.json({ success: true, gameState });
});

// Update Password
app.post('/api/gm/update-password', (req, res) => {
  const { targetName, newPassword, isGm } = req.body;
  if (!targetName || !newPassword) return res.status(400).json({ error: 'Missing fields' });

  try {
    const hash = bcrypt.hashSync(newPassword, 10);
    
    // Check if player exists
    const playerRow = db.prepare("SELECT * FROM players WHERE name = ?").get(targetName) as any;
    if (playerRow) {
      db.prepare("UPDATE players SET password = ? WHERE name = ?").run(hash, targetName);
    } else if (isGm) {
      // If GM doesn't exist yet, insert a GM record
      const gmId = `GM_${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
      db.prepare(`
        INSERT INTO players (id, gameId, countryId, stateId, role, name, token, password)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(gmId, 'SYSTEM', null, null, 'GM', targetName, 'gm-token', hash);
    } else {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ success: true });
  } catch (err) {
    console.error('Password update error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new team from GM Console
app.post('/api/gm/team/create', (req, res) => {
  const { name, zoneName, loginId, password } = req.body;
  if (!name || !loginId || !password) return res.status(400).json({ error: 'Missing fields' });

  try {
    const currentGame = db.prepare("SELECT * FROM games WHERE status != 'ENDED' ORDER BY startTime DESC LIMIT 1").get() as any;
    const gameId = currentGame?.id || 'GAME_D011BB8B';
    
    const countryId = `C_${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
    const code = Math.random().toString(36).substring(2, 6).toUpperCase();
    
    // Deduct from admin bank
    const startingTreasury = 10000;
    if (gameState.adminBank >= startingTreasury) {
      gameState.adminBank -= startingTreasury;
    }

    db.prepare(`
      INSERT INTO countries (id, gameId, name, code, population, gdp, treasury, happiness, zoneId) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(countryId, gameId, name, code, 10, 50, startingTreasury, 50, zoneName);

    const playerId = `P_${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
    const token = Math.random().toString(36).substring(2, 10).toLowerCase();
    const hash = bcrypt.hashSync(password, 10);
    
    db.prepare(`
      INSERT INTO players (id, gameId, countryId, stateId, role, name, token, password)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(playerId, gameId, countryId, null, 'PRIME_MINISTER', loginId, token, hash);

    const newTeam = {
      id: countryId,
      name,
      code,
      zoneName: zoneName || 'Custom Zone',
      isReady: false,
      players: {
        PRIME_MINISTER: {
          id: playerId,
          name: loginId,
          role: 'PRIME_MINISTER',
          teamId: countryId,
          isOnline: false,
          joinedAt: Date.now()
        }
      },
      stats: {
        treasury: startingTreasury / 100, // $B
        gdp: 50,
        population: 10,
        
        // --- Policy-Driven Happiness Metrics ---
        happiness: 50,
        populationSatisfaction: 50,
        disposableIncome: 30, // Base starting DI

        // --- Demographics ---
        demographics: {
            urbanRatio: 60,
            ruralRatio: 40,
            wealthDistribution: {
                poor: 40,
                middleClass: 40,
                rich: 20
            }
        },

        // --- Taxation & Policies ---
        taxRate: 15, // Base 15% aggregate
        incomeTax: 15,
        corporateTax: 15,
        welfareSubsidy: 0,

        // --- Traditional Economic Metrics ---
        employment: 90,
        inflation: 2,
        infrastructure: 50,

        resources: Object.fromEntries(COMPLEX_RESOURCES.map(r => [
          r.id, 
          {
            stockpile: 1000, // Base starting physical reserve to avoid instant crash
            production: 50,
            consumption: 30,
            requiredReserve: 200,
            imports: 0,
            exports: 0
          }
        ]))
      },
      stockpile: Object.fromEntries(COMPLEX_RESOURCES.map(r => [r.id, 1000])),
      constructionQueue: [],
      appliedActionIds: [],
      completedActionIds: [],
      constructionYards: 3,
      developmentLevel: 1,
      activeCrisis: null,
      crisisMitigatedCount: 0,
      successfulTradesCount: 0,
      aidGiven: 0,
      maxActionPoints: 5,
      actionPoints: 5,
      pendingRequests: [],
      stateIds: []
    } as any;
    
    teams.push(newTeam);
    broadcast('STATE_UPDATE');
    res.json({ success: true });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create team', details: err.message });
  }
});
// --- AUCTION ENGINE ENDPOINTS ---
app.post('/api/gm/auction/create', (req, res) => {
  const { title, description, category, startingBid, durationMinutes, rewardStats, rewardResources } = req.body;
  if (!title || !startingBid) return res.status(400).json({ error: 'Missing fields' });

  const durationMs = (durationMinutes || 10) * 60 * 1000;
  
  const newAuction = {
    id: `auc_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
    title,
    description: description || '',
    category: category || 'Strategic Asset',
    startingBid: Number(startingBid),
    highestBid: Number(startingBid),
    endsAt: Date.now() + durationMs,
    isResolved: false,
    rewardStats: rewardStats || {},
    rewardResources: rewardResources || {},
  };

  if (!gameState.auctions) gameState.auctions = [];
  gameState.auctions.push(newAuction);
  
  chatMessages.push({
    id: `auc_ann_${Date.now()}`,
    teamId: 'system',
    teamName: 'World Bank',
    playerName: 'Auctioneer',
    playerRole: 'GM',
    channel: 'GLOBAL',
    content: `📢 WORLD BANK AUCTION: '${title}' is now open for bidding! Starting bid: $${startingBid}B. Ends in ${durationMinutes} minutes.`,
    timestamp: Date.now(),
    isAnnouncement: true,
  });

  broadcast('STATE_UPDATE');
  res.json({ success: true, auction: newAuction });
});

app.post('/api/diplomacy/auction/create', (req, res) => {
  const { teamId, title, description, category, startingBid, durationMinutes, rewardStats, rewardResources } = req.body;
  const team = teams.find(t => t.id === teamId);
  if (!team) return res.status(404).json({ error: 'Team not found' });
  if (!title || startingBid == null) return res.status(400).json({ error: 'Missing fields' });

  // Deduct resources/stats from the creator upfront
  for (const [key, val] of Object.entries(rewardStats || {})) {
    const statKey = key as keyof CountryStats;
    if (typeof val === 'number') {
      if (team.stats[statKey] < val) {
        return res.status(400).json({ error: `Insufficient ${statKey} to auction` });
      }
      team.stats[statKey] -= val;
    }
  }
  for (const [key, val] of Object.entries(rewardResources || {})) {
    const resKey = key as keyof typeof team.stockpile;
    if (typeof val === 'number') {
      if ((team.stockpile[resKey] || 0) < val) {
        return res.status(400).json({ error: `Insufficient ${resKey} to auction` });
      }
      team.stockpile[resKey] -= val;
    }
  }

  const durationMs = (durationMinutes || 10) * 60 * 1000;
  const newAuction = {
    id: `auc_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
    title,
    description: description || '',
    category: category || 'Asset Sale',
    startingBid: Number(startingBid),
    highestBid: Number(startingBid),
    endsAt: Date.now() + durationMs,
    isResolved: false,
    rewardStats: rewardStats || {},
    rewardResources: rewardResources || {},
    creatorTeamId: team.id,
  };

  if (!gameState.auctions) gameState.auctions = [];
  gameState.auctions.push(newAuction);

  chatMessages.push({
    id: `auc_ann_${Date.now()}`,
    teamId: team.id,
    teamName: team.name,
    playerName: 'Auctioneer',
    playerRole: 'GM',
    channel: 'GLOBAL',
    content: `📢 NEW AUCTION BY ${team.name.toUpperCase()}: '${title}' is open for bidding! Starting bid: $${startingBid}B. Ends in ${durationMinutes} minutes.`,
    timestamp: Date.now(),
    isAnnouncement: true,
  });

  broadcast('STATE_UPDATE');
  res.json({ success: true, auction: newAuction });
});

app.post('/api/diplomacy/auction/bid', (req, res) => {
  const { teamId, auctionId, bidAmount } = req.body;
  
  const auction = gameState.auctions?.find(a => a.id === auctionId);
  if (!auction || auction.isResolved) return res.status(400).json({ error: 'Auction not found or ended' });
  
  const team = teams.find(t => t.id === teamId);
  if (!team) return res.status(400).json({ error: 'Team not found' });

  const bid = Number(bidAmount);
  if (bid <= auction.highestBid) return res.status(400).json({ error: 'Bid must be higher than current highest bid' });
  
  if (team.stats.treasury < bid) return res.status(400).json({ error: 'Insufficient Treasury to cover bid' });

  // Refund previous highest bidder
  if (auction.highestBidderId) {
    const prevBidder = teams.find(t => t.id === auction.highestBidderId);
    if (prevBidder) {
      prevBidder.stats.treasury += auction.highestBid;
    }
  }

  // Deduct from new highest bidder
  team.stats.treasury -= bid;
  auction.highestBid = bid;
  auction.highestBidderId = team.id;
  auction.highestBidderName = team.name;

  chatMessages.push({
    id: `auc_bid_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
    teamId: 'system',
    teamName: 'World Bank',
    playerName: 'Auctioneer',
    playerRole: 'GM',
    channel: 'GLOBAL',
    content: `${team.name} has bid $${bid}B for '${auction.title}'.`,
    timestamp: Date.now(),
    isAnnouncement: false,
  });

  broadcast('STATE_UPDATE');
  startEconomyLoop();
  startRandomEventEngine();
  res.json({ success: true });
});

app.post('/api/gm/auction/resolve', (req, res) => {
  const { auctionId } = req.body;
  const auction = gameState.auctions?.find(a => a.id === auctionId);
  if (!auction || auction.isResolved) return res.status(400).json({ error: 'Auction not found or already resolved' });

  auction.isResolved = true;
  auction.endsAt = Date.now();

  if (auction.highestBidderId) {
    const winner = teams.find(t => t.id === auction.highestBidderId);
    if (winner) {
      // Add Admin Bank funds
      gameState.adminBank += auction.highestBid;

      // Give rewards
      for (const [k, v] of Object.entries(auction.rewardStats || {})) {
        const sk = k as keyof CountryStats;
        if (typeof v === 'number') {
          winner.stats[sk] += v;
        }
      }

      chatMessages.push({
        id: `auc_res_${Date.now()}`,
        teamId: 'system',
        teamName: 'World Bank',
        playerName: 'Auctioneer',
        playerRole: 'GM',
        channel: 'GLOBAL',
        content: `🎉 AUCTION CONCLUDED: ${winner.name} won '${auction.title}' for $${auction.highestBid}B!`,
        timestamp: Date.now(),
        isAnnouncement: true,
      });
    }
  } else {
    chatMessages.push({
      id: `auc_res_${Date.now()}`,
      teamId: 'system',
      teamName: 'World Bank',
      playerName: 'Auctioneer',
      playerRole: 'GM',
      channel: 'GLOBAL',
      content: `AUCTION CONCLUDED: '${auction.title}' ended with no bids.`,
      timestamp: Date.now(),
      isAnnouncement: true,
    });
  }

  broadcast('STATE_UPDATE');
  res.json({ success: true, auction });
});

// Reset entire simulation
app.post('/api/gm/reset', (req, res) => {
  teams = deepClone(INITIAL_TEAMS);
  trades = [];
  chatMessages = [
    {
      id: `msg_${Date.now()}`,
      teamId: 'system',
      teamName: 'UN Global Control',
      playerName: 'System Monitor',
      playerRole: 'GM',
      channel: 'GLOBAL',
      content: 'Simulation reset to Phase 0. Welcome to the Global Governance Crisis summit.',
      timestamp: Date.now(),
      isAnnouncement: true,
    },
  ];
  resolutions = deepClone(INITIAL_RESOLUTIONS);
  gameState = {
    phase: 'SETUP',
    timerSeconds: PHASE_DURATIONS.SETUP,
    isTimerRunning: false,
    threatMeter: 75,
    globalFund: 0,
    showLeaderboard: true,
    announcement: 'Simulation reset. Phase 0: Setup Phase active.',
    activeZonalCrises: {
      zone_a: null,
      zone_b: null,
      zone_c: null,
    },
    resolutions: deepClone(INITIAL_RESOLUTIONS),
    treaties: [],
    lastTickTime: Date.now(),
    adminBank: 10000000,
    auctions: [],
  };

  broadcast('STATE_UPDATE');
  res.json({ success: true });
});

// ML Data Feed
app.get('/api/ml/state', (req, res) => {
  res.json(getPublicState());
});

// WebSocket Connection Handling
export function broadcastToGame(gameId, type, payload) {
  const data = JSON.stringify({ type, payload, timestamp: Date.now() });
  for (const client of clients) {
    if (client.ws.readyState === WebSocket.OPEN && client.gameId === gameId) {
      client.ws.send(data);
    }
  }
}

export function broadcastToCountry(countryId, type, payload) {
  const data = JSON.stringify({ type, payload, timestamp: Date.now() });
  for (const client of clients) {
    if (client.ws.readyState === WebSocket.OPEN && client.countryId === countryId) {
      client.ws.send(data);
    }
  }
}

wss.on('connection', (ws, req) => {
  const clientMeta = { ws };
  clients.add(clientMeta);

  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data.toString());
      if (msg.type === 'PING') {
        ws.send(JSON.stringify({ type: 'PONG' }));
      } else if (msg.type === 'AUTH') {
        if (msg.isGm) {
            clientMeta.role = 'GM';
            clientMeta.isGm = true;
            ws.send(JSON.stringify({ type: 'STATE_UPDATE', payload: getPublicState(), timestamp: Date.now() }));
        } else if (msg.token) {
          const player = db.prepare("SELECT * FROM players WHERE token = ?").get(msg.token);
          if (player) {
            clientMeta.playerId = player.id;
            clientMeta.gameId = player.gameId;
            clientMeta.countryId = player.countryId;
            clientMeta.stateId = player.stateId;
            clientMeta.role = player.role;
            
            // Send authorized state
            const game = db.prepare("SELECT * FROM games WHERE id = ?").get(player.gameId);
            ws.send(JSON.stringify({
              type: 'INIT',
              payload: getPublicState(),
              timestamp: Date.now()
            }));
          } else {
            ws.send(JSON.stringify({ type: 'ERROR', payload: { message: 'Invalid Token' } }));
          }
        } else if (msg.teamId && msg.role && msg.playerName) {
          // Handle memory-based join (from /api/auth/join)
          const team = teams.find((t) => t.id === msg.teamId);
          if (team && team.players[msg.role]?.name === msg.playerName) {
            clientMeta.playerId = team.players[msg.role].id;
            clientMeta.teamId = msg.teamId;
            clientMeta.countryId = msg.teamId;
            clientMeta.role = msg.role;
            clientMeta.playerName = msg.playerName;
            clientMeta.isGm = false;

            ws.send(JSON.stringify({
              type: 'INIT',
              payload: getPublicState(),
              timestamp: Date.now()
            }));
          } else {
             ws.send(JSON.stringify({ type: 'ERROR', payload: 'Invalid team credentials' }));
          }
        }
      }
    } catch (err) {
      console.error('WS parse error:', err);
    }
  });

  ws.on('close', () => {
    clients.delete(clientMeta);
  });
});

// Vite middleware or static serving
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        hmr: {
          port: PORT + 1
        }
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    app.use('*', async (req, res, next) => {
      try {
        const url = req.originalUrl;
        const fs = await import('fs');
        const path = await import('path');
        let template = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Global Governance Crisis server running on http://0.0.0.0:${PORT}`);
  });
}

start();
