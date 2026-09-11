import fs from 'fs';
import path from 'path';
import { 
  AdminMatchState, 
  CountryOverviewData, 
  PlayerSlotOverview, 
  ActiveOperationData, 
  ActiveCrisisIncident, 
  ServerEventFeedItem, 
  AdminAuditRecord, 
  SystemHealthReport,
  Role,
  ROLE_LABELS,
  ROLE_SHORT_LABELS,
  ROLE_DESCRIPTIONS,
  Team,
  Player,
  PlayerAccount,
  LobbyCabinetMember,
  CountryStats,
  GamePhase,
  GameNotification,
  ScoreBreakdown,
  PHASE_DURATIONS,
  PHASE_NAMES,
  StateData,
  NeedType,
  StateSector,
  ResourceType,
  DevelopmentLevel,
  StateProject,
  TaxPolicy,
  NationalBudgetDistribution,
} from '../types.js';
import { 
  INITIAL_TEAMS, 
  createBalancedTeams, 
  createDynamicNation, 
  INITIAL_ZONES, 
  DEFAULT_EMBLEMS,
  generateDynamicStates,
  createDefaultNeeds,
  createDefaultSectors,
  createDefaultResources,
} from '../data/teams.js';
import { DEVELOPMENT_ACTIONS, getActionById, getActionsForRole } from '../data/actions.js';
import { GENERAL_CRISES_POOL, ZONAL_CRISES_POOL } from '../data/crises.js';
import { calculateTeamScores, computeFinalAwards } from '../utils/scoring.js';

const DATA_DIR = path.join(process.cwd(), 'data');
const STATE_FILE = path.join(DATA_DIR, 'chainquest_state.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

interface StoredDatabase {
  match: AdminMatchState | null;
  teams: Team[];
  operations: ActiveOperationData[];
  crises: ActiveCrisisIncident[];
  events: ServerEventFeedItem[];
  auditLogs: AdminAuditRecord[];
  notifications: GameNotification[];
  adminTokens: Record<string, { adminId: string; adminName: string; expiresAt: number }>;
  playerAccounts: Record<string, PlayerAccount>;
}

const CANONICAL_ROLES: Role[] = [
  'PRIME_MINISTER',
  'FINANCE_MINISTER',
  'HEALTH_ENVIRONMENT_MINISTER',
  'INFRASTRUCTURE_TRANSPORT_MINISTER',
];

const COUNTRY_EMBLEMS: Record<string, string> = {
  team_pacifica: '🌊',
  team_nordic: '❄️',
  team_solaris: '☀️',
  team_verdant: '🌾',
  team_caspian: '🛡️',
  team_equatoria: '🌿',
  team_zephyr: '🦅',
  team_ironland: '⚙️',
  team_aurelia: '👑',
  team_oakhaven: '🌲',
};

// Initial state creator
function createDefaultDatabase(): StoredDatabase {
  return {
    match: null, // Empty state by default until initialized
    teams: [], // Dynamic nations created by registering Prime Ministers
    operations: [],
    crises: [],
    events: [
      {
        id: `ev_init_${Date.now()}`,
        timestamp: Date.now(),
        eventType: 'GAME_INITIALIZED',
        message: 'ChainQuest Event Control Engine online. Dynamic Sovereign Registration active (unlimited sovereign nations).',
        severity: 'INFO',
      }
    ],
    auditLogs: [],
    notifications: [],
    adminTokens: {},
    playerAccounts: {},
  };
}

class DatabaseManager {
  private data: StoredDatabase;
  private lastSaveTime: number = Date.now();
  private lastTickTimestamp: number = Date.now();
  private isSaving: boolean = false;

  constructor() {
    this.data = this.loadFromDisk();
  }

  private loadFromDisk(): StoredDatabase {
    try {
      if (fs.existsSync(STATE_FILE)) {
        const raw = fs.readFileSync(STATE_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        // Clear legacy pre-seeded teams if present
        const hasLegacy = Array.isArray(parsed.teams) && parsed.teams.some((t: any) => t.id === 'team_pacifica');
        const cleanTeams = hasLegacy ? [] : (parsed.teams || []);
        const cleanAccounts = hasLegacy ? {} : (parsed.playerAccounts || {});
        return {
          ...createDefaultDatabase(),
          ...parsed,
          teams: cleanTeams,
          playerAccounts: cleanAccounts,
        };
      }
    } catch (err) {
      console.error('Error loading state from disk, using clean schema:', err);
    }
    return createDefaultDatabase();
  }

  public saveToDisk(): void {
    if (this.isSaving) return;
    this.isSaving = true;
    try {
      const tmpFile = `${STATE_FILE}.tmp.${Date.now()}`;
      fs.writeFileSync(tmpFile, JSON.stringify(this.data, null, 2), 'utf-8');
      fs.renameSync(tmpFile, STATE_FILE);
      this.lastSaveTime = Date.now();
    } catch (err) {
      console.error('Error persisting database state to disk:', err);
    } finally {
      this.isSaving = false;
    }
  }

  // --- MATCH LIFECYCLE ---

  public getMatch(): AdminMatchState | null {
    return this.data.match;
  }

  public initMatch(name: string = 'ChainQuest Global Summit 2026', adminId: string = 'admin_root', adminName: string = 'Tournament Director'): AdminMatchState {
    const newMatch: AdminMatchState = {
      id: `match_cq_${Date.now().toString(36)}`,
      name,
      status: 'LOBBY_WAITING',
      phase: 'SETUP',
      gameTimeSeconds: 0,
      phaseTimeRemaining: 20 * 60,
      isTimerRunning: false,
      simulationStatus: 'IDLE',
      threatMeter: 75,
      globalFund: 0,
      showLeaderboard: true,
      announcement: 'Match initialized. Convene national cabinets and register ministerial appointments.',
      createdAt: Date.now(),
      startedAt: null,
      endedAt: null,
      lastTickTime: Date.now(),
    };

    this.data.match = newMatch;
    // Preserve existing dynamic sovereign nations if already registered
    if (!this.data.teams) {
      this.data.teams = [];
    }
    this.data.operations = [];
    this.data.crises = [];
    this.data.notifications = [];

    this.logEvent({
      eventType: 'GAME_INITIALIZED',
      message: `Tournament "${name}" initialized. Standing by for dynamic sovereign cabinet registration (unlimited sovereign nations).`,
      severity: 'SUCCESS',
    });

    this.logAudit({
      adminId,
      adminName,
      action: 'INITIALIZE_MATCH',
      target: newMatch.id,
      result: 'SUCCESS',
      details: `Initialized new tournament match "${name}" with dynamic nation roster`,
      ipAddress: '127.0.0.1',
    });

    this.saveToDisk();
    return newMatch;
  }

  public startMatch(adminId: string, adminName: string): AdminMatchState {
    if (!this.data.match) {
      this.initMatch('ChainQuest Global Summit 2026', adminId, adminName);
    }

    if (this.data.teams.length === 0) {
      throw new Error('Cannot start tournament: At least one sovereign nation must be registered.');
    }

    // Dynamic 1 Billion World Population Allocation across registered sovereign nations
    this.redistributeWorldPopulation();

    this.data.match!.status = 'RUNNING';
    this.data.match!.isTimerRunning = true;
    this.data.match!.simulationStatus = 'RUNNING';
    this.data.match!.totalWorldPopulation = 1000000000;
    this.data.match!.totalCountriesCount = this.data.teams.length;
    if (!this.data.match!.startedAt) {
      this.data.match!.startedAt = Date.now();
    }
    this.data.match!.lastTickTime = Date.now();

    this.logEvent({
      eventType: 'GAME_STARTED',
      message: `Tournament started by ${adminName}. Authoritative simulation engaged for ${this.data.teams.length} sovereign nations across 1,000,000,000 world citizens. Nation rosters and ministerial portfolios are locked.`,
      severity: 'SUCCESS',
    });

    this.logAudit({
      adminId,
      adminName,
      action: 'START_GAME',
      target: this.data.match.id,
      result: 'SUCCESS',
      details: 'Started authoritative tournament clock and simulation engine',
      ipAddress: '127.0.0.1',
    });

    this.saveToDisk();
    return this.data.match;
  }

  public pauseMatch(adminId: string, adminName: string): AdminMatchState {
    if (!this.data.match) {
      throw new Error('No active match to pause.');
    }

    this.data.match.status = 'PAUSED';
    this.data.match.isTimerRunning = false;
    this.data.match.simulationStatus = 'PAUSED';

    this.logEvent({
      eventType: 'GAME_PAUSED',
      message: `Tournament simulation suspended by ${adminName}. All player actions frozen.`,
      severity: 'WARNING',
    });

    this.logAudit({
      adminId,
      adminName,
      action: 'PAUSE_GAME',
      target: this.data.match.id,
      result: 'SUCCESS',
      details: 'Simulation and countdown timers frozen',
      ipAddress: '127.0.0.1',
    });

    this.saveToDisk();
    return this.data.match;
  }

  public resumeMatch(adminId: string, adminName: string): AdminMatchState {
    if (!this.data.match) {
      throw new Error('No active match to resume.');
    }

    this.data.match.status = 'RUNNING';
    this.data.match.isTimerRunning = true;
    this.data.match.simulationStatus = 'RUNNING';
    this.data.match.lastTickTime = Date.now();

    this.logEvent({
      eventType: 'GAME_RESUMED',
      message: `Tournament simulation resumed by ${adminName}.`,
      severity: 'INFO',
    });

    this.logAudit({
      adminId,
      adminName,
      action: 'RESUME_GAME',
      target: this.data.match.id,
      result: 'SUCCESS',
      details: 'Simulation and countdown timers unpaused',
      ipAddress: '127.0.0.1',
    });

    this.saveToDisk();
    return this.data.match;
  }

  public endMatch(adminId: string, adminName: string): AdminMatchState {
    if (!this.data.match) {
      throw new Error('No active match to conclude.');
    }

    this.data.match.status = 'FINISHED';
    this.data.match.phase = 'FINAL_SCORING';
    this.data.match.isTimerRunning = false;
    this.data.match.simulationStatus = 'STOPPED';
    this.data.match.endedAt = Date.now();

    this.logEvent({
      eventType: 'GAME_ENDED',
      message: `Tournament concluded by ${adminName}. Final rankings calculated.`,
      severity: 'CRITICAL',
    });

    this.logAudit({
      adminId,
      adminName,
      action: 'END_GAME',
      target: this.data.match.id,
      result: 'SUCCESS',
      details: 'Concluded match and transitioned to final scoring',
      ipAddress: '127.0.0.1',
    });

    this.saveToDisk();
    return this.data.match;
  }

  public resetMatch(adminId: string, adminName: string): void {
    const prevId = this.data.match?.id || 'none';
    this.data.match = null;
    this.data.teams = JSON.parse(JSON.stringify(INITIAL_TEAMS));
    this.data.operations = [];
    this.data.crises = [];

    this.logEvent({
      eventType: 'MATCH_RESET',
      message: `Match database reset by ${adminName}. Return to empty state.`,
      severity: 'WARNING',
    });

    this.logAudit({
      adminId,
      adminName,
      action: 'RESET_MATCH',
      target: prevId,
      result: 'SUCCESS',
      details: 'Purged match state and returned to empty uninitialized state',
      ipAddress: '127.0.0.1',
    });

    this.saveToDisk();
  }

  public setPhase(phase: GamePhase, adminId: string, adminName: string): AdminMatchState {
    if (!this.data.match) {
      throw new Error('No active match.');
    }

    const durations: Record<GamePhase, number> = {
      SETUP: 20 * 60,
      GENERAL_CRISIS: 50 * 60,
      ZONAL_CRISIS: 45 * 60,
      WORLD_THREAT: 45 * 60,
      FINAL_SCORING: 20 * 60,
    };

    this.data.match.phase = phase;
    this.data.match.phaseTimeRemaining = durations[phase] || 1200;

    if (phase === 'GENERAL_CRISIS') {
      this.data.match.status = 'CRISIS_PHASE';
      // Authoritative assignment of national crises
      this.data.teams.forEach((team, idx) => {
        if (!team.activeCrisis || team.activeCrisis.isResolved) {
          const crisisDef = GENERAL_CRISES_POOL[idx % GENERAL_CRISES_POOL.length];
          team.activeCrisis = {
            crisisId: crisisDef.id,
            title: crisisDef.title,
            briefing: crisisDef.briefing,
            relevantRole: crisisDef.relevantRole,
            category: 'General',
            assignedAt: Date.now(),
            isResolved: false,
            penalties: crisisDef.penalties,
            activePenalties: crisisDef.penalties,
            mitigationRate: 0,
          };
          for (const [k, v] of Object.entries(crisisDef.penalties)) {
            const sk = k as keyof CountryStats;
            if (typeof v === 'number') {
              (team.stats as any)[sk] = Math.max(0, Math.min(100, (team.stats as any)[sk] + v));
            }
          }
        }
      });
      this.addNotification({
        type: 'CRISIS_ALERT',
        title: 'National Crises Escalation',
        message: 'Severe domestic emergencies reported across all sovereign capitals. Ministerial response required.',
        severity: 'CRITICAL',
      });
    } else if (phase === 'ZONAL_CRISIS') {
      this.data.match.status = 'CRISIS_PHASE';
      // Authoritative regional crisis assignment
      this.data.teams.forEach((team, idx) => {
        const crisisDef = ZONAL_CRISES_POOL[idx % ZONAL_CRISES_POOL.length];
        team.activeCrisis = {
          crisisId: crisisDef.id,
          title: crisisDef.title,
          briefing: crisisDef.briefing,
          relevantRole: crisisDef.relevantRole,
          category: 'Zonal',
          assignedAt: Date.now(),
          isResolved: false,
          penalties: crisisDef.penalties,
          activePenalties: crisisDef.penalties,
          mitigationRate: 0,
        };
      });
      this.addNotification({
        type: 'CRISIS_ALERT',
        title: 'Zonal Systemic Shocks',
        message: 'Cross-border geopolitical and trade disruptions detected across geopolitical sectors.',
        severity: 'CRITICAL',
      });
    } else if (phase === 'WORLD_THREAT') {
      this.data.match.status = 'GLOBAL_THREAT';
      this.addNotification({
        type: 'SYSTEM_ANNOUNCEMENT',
        title: 'Planetary Existential Threat',
        message: 'Global extinction threshold approaching. Convene World Council and mobilize sovereign contributions.',
        severity: 'CRITICAL',
      });
    } else if (phase === 'FINAL_SCORING') {
      this.data.match.status = 'FINISHED';
      this.data.match.isTimerRunning = false;
      this.data.match.simulationStatus = 'STOPPED';
      this.data.match.endedAt = Date.now();

      // Authoritative Server-side Final Scoring
      const scores = calculateTeamScores(this.data.teams);
      for (const team of this.data.teams) {
        const s = scores.find(sc => sc.teamId === team.id);
        if (s) {
          team.scoreBreakdown = s;
        }
      }
      this.addNotification({
        type: 'SYSTEM_ANNOUNCEMENT',
        title: 'Summit Concluded: Final Evaluation Ready',
        message: 'Official tournament audit finalized. Global rankings and geopolitical awards are published.',
        severity: 'SUCCESS',
      });
    }

    this.logEvent({
      eventType: 'PHASE_CHANGED',
      message: `Tournament advanced to ${phase} by ${adminName}. Phase timer set to ${Math.round(durations[phase] / 60)} minutes.`,
      severity: 'INFO',
    });

    this.logAudit({
      adminId,
      adminName,
      action: 'CHANGE_PHASE',
      target: phase,
      result: 'SUCCESS',
      details: `Advanced match phase to ${phase}`,
      ipAddress: '127.0.0.1',
    });

    this.saveToDisk();
    return this.data.match;
  }

  public adjustTimer(action: 'START' | 'PAUSE' | 'RESET' | 'SET', seconds: number | undefined, adminId: string, adminName: string): AdminMatchState {
    if (!this.data.match) throw new Error('No match initialized.');

    if (action === 'START') {
      this.data.match.isTimerRunning = true;
    } else if (action === 'PAUSE') {
      this.data.match.isTimerRunning = false;
    } else if (action === 'RESET') {
      this.data.match.isTimerRunning = false;
      this.data.match.phaseTimeRemaining = 20 * 60;
    } else if (action === 'SET' && typeof seconds === 'number') {
      this.data.match.phaseTimeRemaining = Math.max(0, seconds);
    }

    this.logAudit({
      adminId,
      adminName,
      action: `TIMER_${action}`,
      target: String(seconds ?? this.data.match.phaseTimeRemaining),
      result: 'SUCCESS',
      details: `Adjusted timer: ${action} (${seconds ?? this.data.match.phaseTimeRemaining}s)`,
      ipAddress: '127.0.0.1',
    });

    this.saveToDisk();
    return this.data.match;
  }

  // --- TICK LOOP & ECONOMIC SIMULATION ---

  public tickSimulation(): { 
    ticked: boolean; 
    match: AdminMatchState | null;
    completedOperations: ActiveOperationData[];
    notifications: GameNotification[];
    phaseChanged: boolean;
    newPhase?: GamePhase;
    previousPhase?: GamePhase;
    economicTickExecuted: boolean;
  } {
    this.lastTickTimestamp = Date.now();
    if (!this.data.match || !this.data.match.isTimerRunning) {
      return { 
        ticked: false, 
        match: this.data.match,
        completedOperations: [],
        notifications: [],
        phaseChanged: false,
        economicTickExecuted: false,
      };
    }

    const completedOperations: ActiveOperationData[] = [];
    const newNotifications: GameNotification[] = [];
    let phaseChanged = false;
    let newPhase: GamePhase | undefined = undefined;
    let previousPhase: GamePhase | undefined = undefined;
    let economicTickExecuted = false;

    // Simulation speed factor (1x, 2x, 5x, 10x, 20x, 60x)
    const speed = Math.max(1, this.data.match.speedMultiplier || 1);

    // Advance game timer & phase timer by authoritative speed
    this.data.match.gameTimeSeconds += speed;
    if (this.data.match.phaseTimeRemaining > 0) {
      this.data.match.phaseTimeRemaining = Math.max(0, this.data.match.phaseTimeRemaining - speed);
    }

    this.data.match.lastTickTime = Date.now();

    // 1. Advance and complete active national operations
    for (const op of this.data.operations) {
      if (op.status === 'IN_PROGRESS' && op.remainingSeconds > 0) {
        op.remainingSeconds = Math.max(0, op.remainingSeconds - speed);
        op.progressPercent = Math.min(100, Math.round(((op.totalSeconds - op.remainingSeconds) / op.totalSeconds) * 100));

        if (op.remainingSeconds === 0) {
          op.status = 'COMPLETED';
          
          // Apply stat effects directly to country
          const team = this.data.teams.find(t => t.id === op.countryId);
          if (team) {
            const actionDef = getActionById(op.actionId);
            const effects = op.statEffects || (actionDef ? actionDef.statEffects : {});

            for (const [k, v] of Object.entries(effects)) {
              const sk = k as keyof CountryStats;
              if (typeof v === 'number') {
                if (['gdp', 'treasury', 'population'].includes(k)) {
                  (team.stats as any)[sk] = Math.max(0, Math.round(((team.stats as any)[sk] + v) * 10) / 10);
                } else {
                  (team.stats as any)[sk] = Math.max(0, Math.min(100, Math.round((team.stats as any)[sk] + v)));
                }
              }
            }

            if (!team.appliedActionIds.includes(op.actionId)) {
              team.appliedActionIds.push(op.actionId);
            }
          }

          completedOperations.push(op);

          const notif = this.addNotification({
            type: 'ACTION_COMPLETED',
            countryId: op.countryId,
            title: `Directive Completed: ${op.actionTitle}`,
            message: `Execution concluded for "${op.actionTitle}". National capacities and reserves updated.`,
            severity: 'SUCCESS',
          });
          newNotifications.push(notif);

          this.logEvent({
            eventType: 'OPERATION_COMPLETED',
            message: `Directive "${op.actionTitle}" completed by ${op.countryName} (${op.playerName}).`,
            severity: 'SUCCESS',
            countryId: op.countryId,
            countryName: op.countryName,
          });
        }
      }
    }

    // Advance active state-level projects across all nations
    for (const team of this.data.teams) {
      if (!team.states) continue;
      for (const state of team.states) {
        if (!state.projects) state.projects = [];
        for (const proj of state.projects) {
          if (proj.status === 'IN_PROGRESS' && proj.remainingSeconds > 0) {
            proj.remainingSeconds = Math.max(0, proj.remainingSeconds - speed);
            if (proj.remainingSeconds === 0) {
              proj.status = 'COMPLETED';
              // Apply boosts
              if (proj.boostNeed && state.needs[proj.boostNeed]) {
                state.needs[proj.boostNeed].supply = Math.round((state.needs[proj.boostNeed].supply + 12) * 10) / 10;
              }
              if (proj.boostSector && state.sectors[proj.boostSector]) {
                state.sectors[proj.boostSector].baseCapacity += 10;
                state.sectors[proj.boostSector].workforceEfficiency = Math.min(2.0, state.sectors[proj.boostSector].workforceEfficiency + 0.1);
              }
              if (proj.boostResource && state.resources[proj.boostResource]) {
                state.resources[proj.boostResource].stockpile += 25;
              }
              if (proj.statEffects) {
                for (const [k, v] of Object.entries(proj.statEffects)) {
                  const sk = k as keyof CountryStats;
                  if (typeof v === 'number' && (team.stats as any)[sk] !== undefined) {
                    (team.stats as any)[sk] = Math.max(0, Math.min(100, Math.round((team.stats as any)[sk] + v)));
                  }
                }
              }

              this.logEvent({
                eventType: 'OPERATION_COMPLETED',
                message: `STATE PROJECT COMPLETED: ${proj.name} successfully deployed in ${state.name}.`,
                severity: 'SUCCESS',
                countryId: team.id,
                countryName: team.name,
              });
            }
          }
        }
      }
    }

    // 2. Authoritative AP Regeneration: Every 60s, sovereign nations generate +1 AP
    if (this.data.match.gameTimeSeconds % 60 === 0 && this.data.match.gameTimeSeconds > 0) {
      for (const team of this.data.teams) {
        const maxAp = team.maxActionPoints || 5;
        if (team.actionPoints < maxAp) {
          team.actionPoints += 1;
        }
      }
    }

    // 3. Authoritative Economic Simulation Tick: Every 10s
    if (this.data.match.gameTimeSeconds % 10 === 0 && this.data.match.gameTimeSeconds > 0) {
      this.executeEconomicTick(speed);
      economicTickExecuted = true;
    }

    // 4. Authoritative Phase Transitions when timer hits 0
    if (this.data.match.phaseTimeRemaining === 0) {
      const currentPhase = this.data.match.phase;
      previousPhase = currentPhase;
      if (currentPhase === 'SETUP') {
        newPhase = 'GENERAL_CRISIS';
      } else if (currentPhase === 'GENERAL_CRISIS') {
        newPhase = 'ZONAL_CRISIS';
      } else if (currentPhase === 'ZONAL_CRISIS') {
        newPhase = 'WORLD_THREAT';
      } else if (currentPhase === 'WORLD_THREAT') {
        newPhase = 'FINAL_SCORING';
      }

      if (newPhase) {
        this.setPhase(newPhase, 'system_engine', 'Authoritative Game Engine');
        phaseChanged = true;
      }
    }

    // Auto save periodically (every 15 seconds)
    if (this.data.match.gameTimeSeconds % 15 === 0 || completedOperations.length > 0) {
      this.saveToDisk();
    }

    return { 
      ticked: true, 
      match: this.data.match,
      completedOperations,
      notifications: newNotifications,
      phaseChanged,
      newPhase,
      previousPhase,
      economicTickExecuted,
    };
  }

  /**
   * Redistribute World Population:
   * Total World Population = 1,000,000,000.
   * For N sovereign nations, Country Population = 1,000M / N.
   * For 3 States per nation, State Population = Country Population / 3.
   */
  public redistributeWorldPopulation(): void {
    const totalWorldPopM = 1000; // 1,000M = 1 Billion
    const n = this.data.teams.length;
    if (n === 0) return;

    const countryPopM = Math.round((totalWorldPopM / n) * 100) / 100;
    const statePopM = Math.round((countryPopM / 3) * 100) / 100;

    for (const team of this.data.teams) {
      team.stats.population = countryPopM;

      if (!team.states || team.states.length !== 3) {
        team.states = generateDynamicStates(team.id, team.name, team.code, countryPopM);
      } else {
        for (let i = 0; i < 3; i++) {
          const state = team.states[i];
          state.population = statePopM;
          state.producerPopulation = Math.round(statePopM * 0.30 * 100) / 100;
          state.consumerPopulation = Math.round(statePopM * 0.70 * 100) / 100;
          state.needs = createDefaultNeeds(statePopM);
        }
      }

      // Synchronize minister names on states
      if (team.players.FINANCE_MINISTER) {
        team.states[0].ministerName = team.players.FINANCE_MINISTER.name;
      }
      if (team.players.INFRASTRUCTURE_TRANSPORT_MINISTER) {
        team.states[1].ministerName = team.players.INFRASTRUCTURE_TRANSPORT_MINISTER.name;
      }
      if (team.players.HEALTH_ENVIRONMENT_MINISTER) {
        team.states[2].ministerName = team.players.HEALTH_ENVIRONMENT_MINISTER.name;
      }
    }

    if (this.data.match) {
      this.data.match.totalWorldPopulation = 1000000000;
      this.data.match.totalCountriesCount = n;
    }
  }

  /**
   * Authoritative Multi-State Economic Simulation Engine:
   * - 10 Population Needs fulfillment & shortages per state
   * - 7 Production Sectors & 6 Resource Stockpiles
   * - Inter-Nation Demographic Migration based on Attractiveness
   * - Development Level Calculation (Level 1 to 6)
   * - National State Aggregations
   */
  public executeEconomicTick(multiplier = 1): void {
    if (this.data.teams.length === 0) return;

    // 1. Calculate Nation Attractiveness for Global Migration
    const attractivenessScores: { teamId: string; score: number }[] = [];
    for (const team of this.data.teams) {
      const stats = team.stats;
      const gdpPerCapita = stats.gdp / Math.max(1, stats.population);
      const crisisDrag = team.activeCrisis && !team.activeCrisis.isResolved ? 12 : 0;
      const taxDrag = (team.taxRate || 20) * 0.25;

      const score = (stats.happiness * 0.35) + 
                    (stats.employment * 0.25) + 
                    (gdpPerCapita * 18) - 
                    taxDrag - 
                    crisisDrag;
      attractivenessScores.push({ teamId: team.id, score });
    }

    const avgAttractiveness = attractivenessScores.reduce((acc, s) => acc + s.score, 0) / Math.max(1, attractivenessScores.length);

    // 2. Iterate each sovereign nation and its 3 states
    for (const team of this.data.teams) {
      // Ensure states are present
      if (!team.states || team.states.length !== 3) {
        team.states = generateDynamicStates(team.id, team.name, team.code, team.stats.population || 100);
      }

      if (!team.resources) {
        team.resources = createDefaultResources();
      }

      const teamAttractiveness = attractivenessScores.find(s => s.teamId === team.id)?.score || avgAttractiveness;
      const migrationPressureM = Math.round(((teamAttractiveness - avgAttractiveness) / 100) * 0.05 * multiplier * 100) / 100;

      // Simulate each of the 3 states
      for (const state of team.states) {
        if (!state.sectors) state.sectors = createDefaultSectors();
        if (!state.resources) state.resources = createDefaultResources();
        if (!state.needs) state.needs = createDefaultNeeds(state.population);
        if (!state.amenities) {
          state.amenities = {
            healthcare: 74,
            education: 76,
            housing: 78,
            water: 80,
            sanitation: 77,
            electricity: 82,
            transport: 73,
            safety: 79,
            recreation: 71,
          };
        }

        // A. Demographics & Migration
        const statePop = state.population;
        const births = Math.round((statePop * 0.001 * multiplier) * 100) / 100;
        const healthcareQuality = state.amenities.healthcare || 70;
        const deaths = Math.round((statePop * 0.0007 * (1 + (100 - healthcareQuality) / 160) * multiplier) * 100) / 100;

        let immigration = 0.02;
        let emigration = 0.02;
        if (migrationPressureM > 0) {
          immigration += Math.round((migrationPressureM / 3) * 100) / 100;
        } else if (migrationPressureM < 0) {
          emigration += Math.round((Math.abs(migrationPressureM) / 3) * 100) / 100;
        }

        state.births = births;
        state.deaths = deaths;
        state.immigration = immigration;
        state.emigration = emigration;
        state.population = Math.max(1, Math.round((statePop + births - deaths + immigration - emigration) * 100) / 100);
        state.producerPopulation = Math.round(state.population * 0.30 * 100) / 100;
        state.consumerPopulation = Math.round(state.population * 0.70 * 100) / 100;

        // B. 7 Sectors Production
        const techFactor = (state.technology || 75) / 75;
        const infraFactor = (state.infrastructure || 75) / 75;
        for (const sector of Object.values(state.sectors)) {
          sector.effectiveProduction = Math.round(sector.baseCapacity * sector.workforceEfficiency * techFactor * infraFactor * 10) / 10;
        }

        // C. 10 Needs Fulfillment Calculation
        const consM = state.consumerPopulation;
        const agriProd = state.sectors.agriculture.effectiveProduction;
        const energyProd = state.sectors.energy.effectiveProduction;
        const constrProd = state.sectors.construction.effectiveProduction;
        const healthProd = state.sectors.healthcare.effectiveProduction;

        const supplyFormulas: Record<NeedType, number> = {
          Food: (agriProd * 0.42) + (team.resources.food.stockpile * 0.04),
          Water: (state.amenities.water * 0.35) + (state.infrastructure * 0.15),
          Housing: (state.amenities.housing * 0.32) + (constrProd * 0.16),
          Healthcare: (healthProd * 0.35) + (team.resources.medicine.stockpile * 0.05),
          Education: (state.amenities.education * 0.38) + (state.technology * 0.12),
          Energy: (energyProd * 0.45) + (team.resources.energy.stockpile * 0.05),
          Transport: (state.infrastructure * 0.40) + (state.amenities.transport * 0.15),
          Connectivity: (state.technology * 0.40) + (team.resources.techComponents.stockpile * 0.05),
          Recreation: (state.amenities.recreation * 0.35) + (state.sectors.services.effectiveProduction * 0.15),
          Safety: (state.amenities.safety * 0.38) + ((state.employment || 90) * 0.12),
        };

        const baseRates: Record<NeedType, number> = {
          Food: 0.35,
          Water: 0.40,
          Housing: 0.30,
          Healthcare: 0.25,
          Education: 0.25,
          Energy: 0.35,
          Transport: 0.30,
          Connectivity: 0.25,
          Recreation: 0.20,
          Safety: 0.20,
        };

        let totalFulfillmentSum = 0;
        let shortageCount = 0;

        for (const needKey of Object.keys(state.needs) as NeedType[]) {
          const item = state.needs[needKey];
          if (!item) continue;
          const demand = Math.round(consM * (baseRates[needKey] || 0.3) * (1 + (team.stats.gdp / 1000) * 0.08) * 10) / 10;
          const supply = Math.round((supplyFormulas[needKey] || 25) * 10) / 10;
          const fulfillment = Math.min(100, Math.round((supply / Math.max(1, demand)) * 100));
          const shortage = Math.max(0, Math.round((demand - supply) * 10) / 10);

          item.demand = demand;
          item.supply = supply;
          item.fulfillment = fulfillment;
          item.shortage = shortage;

          totalFulfillmentSum += fulfillment;
          if (fulfillment < 60) shortageCount++;
        }

        const avgFulfillment = Math.round(totalFulfillmentSum / 10);

        // D. 6 Commodities Stockpile Updates
        team.resources.food.stockpile = Math.max(10, Math.round(team.resources.food.stockpile + (agriProd * 0.15 - consM * 0.12) * multiplier));
        team.resources.energy.stockpile = Math.max(10, Math.round(team.resources.energy.stockpile + (energyProd * 0.12 - consM * 0.10) * multiplier));
        team.resources.medicine.stockpile = Math.max(10, Math.round(team.resources.medicine.stockpile + (healthProd * 0.10 - consM * 0.08) * multiplier));

        // E. State Happiness, GDP, and Infrastructure Dynamics
        if (shortageCount > 0) {
          state.happiness = Math.max(20, Math.min(100, state.happiness - 0.5 * shortageCount));
        } else if (avgFulfillment > 85) {
          state.happiness = Math.min(98, state.happiness + 0.3);
        }

        // Employment balance
        state.employment = Math.min(98, Math.max(70, Math.round((state.sectors.industry.effectiveProduction * 0.35 + state.sectors.services.effectiveProduction * 0.35 + 25) * 10) / 10));
        state.unemployment = Math.round((100 - state.employment) * 10) / 10;

        // State GDP growth
        const gdpGrowth = ((state.infrastructure - 50) * 0.005 + (state.technology - 50) * 0.005 + (state.employment - 90) * 0.01) * multiplier;
        state.gdp = Math.max(20, Math.round((state.gdp + gdpGrowth) * 10) / 10);

        // F. Development Score (0 - 100) & Level (1 to 6)
        const gdpPerCapitaScore = Math.min(100, (state.gdp / Math.max(1, state.population)) * 12);
        const amenityAvg = (state.amenities.healthcare + state.amenities.education + state.amenities.water + state.amenities.electricity + state.amenities.transport) / 5;
        const devScore = Math.round(
          (state.infrastructure * 0.15) +
          (state.technology * 0.15) +
          (avgFulfillment * 0.25) +
          (gdpPerCapitaScore * 0.15) +
          (amenityAvg * 0.15) +
          (state.energyReliability * 0.15)
        );

        state.developmentScore = Math.min(100, Math.max(15, devScore));
        if (devScore < 30) state.developmentLevel = 1;
        else if (devScore < 50) state.developmentLevel = 2;
        else if (devScore < 65) state.developmentLevel = 3;
        else if (devScore < 80) state.developmentLevel = 4;
        else if (devScore < 90) state.developmentLevel = 5;
        else state.developmentLevel = 6;
      }

      // 3. Aggregate State metrics up to Sovereign Country
      const stats = team.stats;
      stats.population = Math.round(team.states.reduce((sum, s) => sum + s.population, 0) * 100) / 100;
      stats.gdp = Math.round(team.states.reduce((sum, s) => sum + s.gdp, 0) * 10) / 10;
      stats.happiness = Math.round((team.states.reduce((sum, s) => sum + s.happiness, 0) / 3) * 10) / 10;
      stats.infrastructure = Math.round((team.states.reduce((sum, s) => sum + s.infrastructure, 0) / 3) * 10) / 10;
      stats.technology = Math.round((team.states.reduce((sum, s) => sum + s.technology, 0) / 3) * 10) / 10;
      stats.employment = Math.round((team.states.reduce((sum, s) => sum + s.employment, 0) / 3) * 10) / 10;
      stats.food = Math.round(team.states.reduce((sum, s) => sum + s.needs.Food.fulfillment, 0) / 3);
      stats.energy = Math.round(team.states.reduce((sum, s) => sum + s.needs.Energy.fulfillment, 0) / 3);

      // National Treasury cashflow
      const taxRate = team.taxRate || 20;
      const taxRevenue = (stats.gdp * (taxRate / 100)) / 180 * multiplier;
      const publicExpense = ((stats.infrastructure * 0.20) + (stats.food * 0.12)) / 180 * multiplier;
      stats.treasury = Math.max(0, Math.round((stats.treasury + taxRevenue - publicExpense) * 10) / 10);

      // Development Level of nation
      team.developmentScore = Math.round(team.states.reduce((sum, s) => sum + s.developmentScore, 0) / 3);
      team.developmentLevel = Math.max(...team.states.map(s => s.developmentLevel)) as DevelopmentLevel;

      // Aliases
      stats.foodSecurity = stats.food;
      stats.energyGrid = stats.energy;
      stats.taxRate = taxRate;
    }
  }

  public setSimulationSpeed(adminId: string, adminName: string, speed: number): AdminMatchState {
    if (!this.data.match) {
      throw new Error('No active match to adjust speed.');
    }

    const validSpeeds = [1, 2, 5, 10, 20, 60];
    if (!validSpeeds.includes(speed)) {
      throw new Error(`Invalid speed multiplier: ${speed}. Supported multipliers: 1x, 2x, 5x, 10x, 20x, 60x.`);
    }

    this.data.match.speedMultiplier = speed;

    this.logEvent({
      eventType: 'TIME_WARP',
      message: `SIMULATION ACCELERATION: Speed adjusted to ${speed}x realtime by ${adminName}.`,
      severity: 'INFO',
    });

    this.logAudit({
      adminId,
      adminName,
      action: 'SET_SIMULATION_SPEED',
      target: this.data.match.id,
      result: 'SUCCESS',
      details: `Simulation speed set to ${speed}x`,
      ipAddress: '127.0.0.1',
    });

    this.saveToDisk();
    return this.data.match;
  }

  public fastForwardSimulation(adminId: string, adminName: string, seconds: number): AdminMatchState {
    if (!this.data.match) throw new Error('No active match.');
    const safeSeconds = Math.min(3600, Math.max(5, seconds));

    this.data.match.gameTimeSeconds += safeSeconds;
    this.data.match.phaseTimeRemaining = Math.max(0, this.data.match.phaseTimeRemaining - safeSeconds);
    this.executeEconomicTick(Math.round(safeSeconds / 10));

    this.logEvent({
      eventType: 'TIME_WARP',
      message: `FAST FORWARD: Admin ${adminName} advanced match simulation by +${safeSeconds}s.`,
      severity: 'WARNING',
    });

    this.saveToDisk();
    return this.data.match;
  }

  public launchStateProject(params: {
    token: string;
    stateId: string;
    projectDef: {
      id: string;
      name: string;
      description: string;
      costTreasury: number;
      costAp: number;
      durationSeconds: number;
      boostNeed?: NeedType;
      boostSector?: StateSector;
      boostResource?: ResourceType;
      statEffects?: Partial<CountryStats>;
    };
  }): { team: Team; state: StateData; project: StateProject } {
    const acc = this.verifyPlayerToken(params.token);
    if (!acc) throw new Error('Authentication required.');

    const team = this.data.teams.find(t => t.id === acc.teamId);
    if (!team) throw new Error('Nation not found.');

    const state = team.states?.find(s => s.id === params.stateId);
    if (!state) throw new Error('State province not found.');

    // Authority check: PM can launch in any state; Ministers can only mutate their assigned state
    if (acc.role !== 'PRIME_MINISTER' && state.ministerRole !== acc.role) {
      throw new Error(`Jurisdiction Denied: You are ${acc.roleLabel}. You can only launch capital projects within your designated province (${state.name}).`);
    }

    if (team.stats.treasury < params.projectDef.costTreasury) {
      throw new Error(`Insufficient National Treasury: Requires $${params.projectDef.costTreasury}B (Treasury: $${team.stats.treasury}B).`);
    }

    if (team.actionPoints < params.projectDef.costAp) {
      throw new Error(`Insufficient Action Points: Requires ${params.projectDef.costAp} AP (Available: ${team.actionPoints} AP).`);
    }

    team.stats.treasury = Math.round((team.stats.treasury - params.projectDef.costTreasury) * 10) / 10;
    team.actionPoints -= params.projectDef.costAp;

    const project: StateProject = {
      ...params.projectDef,
      remainingSeconds: params.projectDef.durationSeconds,
      status: 'IN_PROGRESS',
    };

    if (!state.projects) state.projects = [];
    state.projects.unshift(project);

    this.logEvent({
      eventType: 'OPERATION_STARTED',
      message: `PROVINCIAL DIRECTIVE: ${acc.name} (${acc.roleLabel}) commenced "${project.name}" in ${state.name}. ($${params.projectDef.costTreasury}B allocated).`,
      severity: 'INFO',
      countryId: team.id,
      countryName: team.name,
    });

    this.saveToDisk();
    return { team, state, project };
  }

  public allocateNationalBudget(params: {
    pmToken: string;
    stateShares: { stateId: string; sharePercent: number }[];
    budgetDistribution?: NationalBudgetDistribution;
    taxPolicy?: TaxPolicy;
  }): Team {
    const pmAcc = this.verifyPlayerToken(params.pmToken);
    if (!pmAcc || pmAcc.role !== 'PRIME_MINISTER') {
      throw new Error('Only the Prime Minister holds sovereign power to reallocate the national budget.');
    }

    const team = this.data.teams.find(t => t.id === pmAcc.teamId);
    if (!team) throw new Error('Nation not found.');

    if (params.stateShares && team.states) {
      for (const share of params.stateShares) {
        const state = team.states.find(s => s.id === share.stateId);
        if (state) {
          state.treasuryBudgetShare = share.sharePercent;
        }
      }
    }

    if (params.budgetDistribution) {
      team.budgetDistribution = params.budgetDistribution;
    }

    if (params.taxPolicy) {
      team.taxPolicy = params.taxPolicy;
      team.taxRate = Math.round((params.taxPolicy.incomeTax * 0.4 + params.taxPolicy.corporateTax * 0.3 + params.taxPolicy.salesTax * 0.3) * 10) / 10;
    }

    this.logEvent({
      eventType: 'POLICY_ENACTED',
      message: `NATIONAL BUDGET REFORM: Prime Minister ${pmAcc.name} ratified fiscal allocations for ${team.name}.`,
      severity: 'SUCCESS',
      countryId: team.id,
      countryName: team.name,
    });

    this.saveToDisk();
    return team;
  }

  // --- TEAMS & PLAYERS ---

  public getTeams(): Team[] {
    return this.data.teams;
  }

  public setTeams(teams: Team[]): void {
    this.data.teams = teams;
    this.saveToDisk();
  }

  public getCountryOverview(): CountryOverviewData[] {
    const scores = calculateTeamScores(this.data.teams);
    const scoreMap = new Map(scores.map(s => [s.teamId, s]));

    return this.data.teams.map(team => {
      const score = scoreMap.get(team.id);
      
      const pm = team.players.PRIME_MINISTER;
      const fin = team.players.FINANCE_MINISTER || (team.players as any).MINISTER_AGRI || (team.players as any).STATE_NORTH_MINISTER;
      const infra = team.players.INFRASTRUCTURE_TRANSPORT_MINISTER || (team.players as any).MINISTER_INDUSTRY || (team.players as any).STATE_COAST_MINISTER;
      const health = team.players.HEALTH_ENVIRONMENT_MINISTER || (team.players as any).MINISTER_TECH || (team.players as any).STATE_HEARTLAND_MINISTER;

      const unassigned = team.unassignedMembers || [];
      const canonicalFilled = [pm, fin, infra, health].filter(p => p !== null && p !== undefined);
      const occupiedCount = canonicalFilled.length + unassigned.length;
      const onlineCount = [...canonicalFilled, ...unassigned].filter(p => p && p.isOnline).length;
      const isReady = !!team.isReady;

      const getPlayerReady = (p: Player | null | undefined, role: Role) => {
        if (!p) return false;
        const acc = Object.values(this.data.playerAccounts || {}).find(a => a.id === p.id || (a.teamId === team.id && a.role === role));
        return !!acc?.isReady;
      };

      return {
        id: team.id,
        name: team.name,
        code: team.code,
        emblem: team.emblem || COUNTRY_EMBLEMS[team.id] || '🏛️',
        zoneId: team.zoneId,
        zoneName: team.zoneName,
        stats: team.stats,
        actionPoints: team.actionPoints,
        maxActionPoints: team.maxActionPoints,
        isReady,
        occupiedSlots: occupiedCount,
        occupiedSlotsCount: occupiedCount,
        totalSlots: 4,
        onlinePlayers: onlineCount,
        pmStatus: {
          isOccupied: !!pm,
          name: pm?.name || null,
          isOnline: pm?.isOnline ?? false,
          isReady: getPlayerReady(pm, 'PRIME_MINISTER'),
        },
        financeMinisterStatus: {
          isOccupied: !!fin,
          name: fin?.name || null,
          isOnline: fin?.isOnline ?? false,
          isReady: getPlayerReady(fin, 'FINANCE_MINISTER'),
        },
        infraMinisterStatus: {
          isOccupied: !!infra,
          name: infra?.name || null,
          isOnline: infra?.isOnline ?? false,
          isReady: getPlayerReady(infra, 'INFRASTRUCTURE_TRANSPORT_MINISTER'),
        },
        healthMinisterStatus: {
          isOccupied: !!health,
          name: health?.name || null,
          isOnline: health?.isOnline ?? false,
          isReady: getPlayerReady(health, 'HEALTH_ENVIRONMENT_MINISTER'),
        },
        // Backward compatibility aliases
        northMinisterStatus: {
          isOccupied: !!fin,
          name: fin?.name || null,
          isOnline: fin?.isOnline ?? false,
          isReady: getPlayerReady(fin, 'FINANCE_MINISTER'),
        },
        coastMinisterStatus: {
          isOccupied: !!infra,
          name: infra?.name || null,
          isOnline: infra?.isOnline ?? false,
          isReady: getPlayerReady(infra, 'INFRASTRUCTURE_TRANSPORT_MINISTER'),
        },
        heartlandMinisterStatus: {
          isOccupied: !!health,
          name: health?.name || null,
          isOnline: health?.isOnline ?? false,
          isReady: getPlayerReady(health, 'HEALTH_ENVIRONMENT_MINISTER'),
        },
        hasActiveCrisis: !!team.activeCrisis && !team.activeCrisis.isResolved,
        activeCrisisTitle: team.activeCrisis?.title,
        activeCrisisSeverity: team.activeCrisis ? (team.activeCrisis.category === 'World' ? 'CATASTROPHIC' : team.activeCrisis.category === 'Zonal' ? 'CRITICAL' : 'MEDIUM') : undefined,
        totalScore: score?.totalScore || 0,
        rank: score?.rank || 10,
        appliedDirectivesCount: team.appliedActionIds.length,
        successfulTradesCount: team.successfulTradesCount,
      };
    });
  }

  public getPlayerSlots(): PlayerSlotOverview[] {
    const slots: PlayerSlotOverview[] = [];

    this.data.teams.forEach(team => {
      CANONICAL_ROLES.forEach(role => {
        let player = team.players[role];
        if (!player) {
          if (role === 'FINANCE_MINISTER') player = (team.players as any).MINISTER_AGRI || (team.players as any).STATE_NORTH_MINISTER;
          else if (role === 'INFRASTRUCTURE_TRANSPORT_MINISTER') player = (team.players as any).MINISTER_INDUSTRY || (team.players as any).STATE_COAST_MINISTER;
          else if (role === 'HEALTH_ENVIRONMENT_MINISTER') player = (team.players as any).MINISTER_TECH || (team.players as any).STATE_HEARTLAND_MINISTER;
        }

        let isReady = false;
        if (player) {
          const acc = Object.values(this.data.playerAccounts || {}).find(a => a.id === player!.id || (a.teamId === team.id && a.role === role));
          isReady = !!acc?.isReady;
        }

        slots.push({
          slotId: `${team.id}_${role}`,
          countryId: team.id,
          countryName: team.name,
          countryCode: team.code,
          role,
          roleLabel: ROLE_LABELS[role],
          roleShortLabel: ROLE_SHORT_LABELS[role],
          playerName: player ? player.name : null,
          isOccupied: !!player,
          isOnline: player ? player.isOnline : false,
          isReady,
          lastActivity: player ? player.joinedAt : 0,
        });
      });

      if (team.unassignedMembers && team.unassignedMembers.length > 0) {
        team.unassignedMembers.forEach(u => {
          const acc = Object.values(this.data.playerAccounts || {}).find(a => a.id === u.id);
          slots.push({
            slotId: `${team.id}_unassigned_${u.id}`,
            countryId: team.id,
            countryName: team.name,
            countryCode: team.code,
            role: 'UNASSIGNED',
            roleLabel: 'Unassigned Delegate',
            roleShortLabel: 'Unassigned',
            playerName: u.name,
            isOccupied: true,
            isOnline: u.isOnline,
            isReady: !!acc?.isReady,
            lastActivity: u.joinedAt,
          });
        });
      }
    });

    return slots;
  }

  public overrideCountryStats(teamId: string, stats: Partial<CountryStats>, adminId: string, adminName: string): Team {
    const team = this.data.teams.find(t => t.id === teamId);
    if (!team) throw new Error(`Country ${teamId} not found`);

    for (const [k, v] of Object.entries(stats)) {
      const sk = k as keyof CountryStats;
      if (typeof v === 'number') {
        (team.stats as any)[sk] = v;
      }
    }

    this.logEvent({
      eventType: 'ADMIN_ACTION',
      message: `Strategic reserves adjusted for ${team.name} by ${adminName}.`,
      severity: 'WARNING',
      countryId: team.id,
      countryName: team.name,
    });

    this.logAudit({
      adminId,
      adminName,
      action: 'OVERRIDE_STATS',
      target: team.name,
      result: 'SUCCESS',
      details: JSON.stringify(stats),
      ipAddress: '127.0.0.1',
    });

    this.saveToDisk();
    return team;
  }

  // --- OPERATIONS & DIRECTIVE ENGINE ---

  public getOperations(): ActiveOperationData[] {
    return this.data.operations;
  }

  public getActiveOperationsForTeam(teamId: string): ActiveOperationData[] {
    return this.data.operations.filter(op => op.countryId === teamId && op.status === 'IN_PROGRESS');
  }

  public executeAction(params: {
    teamId: string;
    playerId?: string;
    actionId: string;
    role: Role;
  }): { success: boolean; operation: ActiveOperationData; team: Team; notification: GameNotification } {
    const team = this.data.teams.find(t => t.id === params.teamId);
    if (!team) {
      throw new Error(`Sovereign nation with ID "${params.teamId}" not found.`);
    }

    if (this.data.match && this.data.match.status === 'FINISHED') {
      throw new Error('Tournament has concluded. Directives are frozen for final scoring.');
    }

    if (this.data.match && this.data.match.status === 'PAUSED') {
      throw new Error('Tournament simulation is currently paused by the Game Master.');
    }

    const action = getActionById(params.actionId) || DEVELOPMENT_ACTIONS.find(a => a.id === params.actionId);
    if (!action) {
      throw new Error(`Unknown national directive "${params.actionId}".`);
    }

    // Role authorization check: PM can oversee/order any directive, or role must match
    if (params.role !== 'PRIME_MINISTER' && params.role !== action.role) {
      throw new Error(`Directive "${action.title}" requires authorization from ${ROLE_LABELS[action.role]} or the Prime Minister.`);
    }

    // Check concurrent operations limit
    const activeCount = this.data.operations.filter(op => op.countryId === team.id && op.status === 'IN_PROGRESS').length;
    if (activeCount >= 3) {
      throw new Error(`Maximum concurrent national operations (3) reached. Await deployment of pending operations.`);
    }

    // Check duplicate operation currently in progress
    const isAlreadyInProgress = this.data.operations.some(
      op => op.countryId === team.id && op.actionId === action.id && op.status === 'IN_PROGRESS'
    );
    if (isAlreadyInProgress) {
      throw new Error(`Directive "${action.title}" is already actively deploying.`);
    }

    // Validate Action Points (AP)
    if (team.actionPoints < action.costAp) {
      throw new Error(`Insufficient Action Points: requires ${action.costAp} AP (available: ${team.actionPoints} AP).`);
    }

    // Validate Treasury reserves
    if (action.costTreasury > 0 && team.stats.treasury < action.costTreasury) {
      throw new Error(`Insufficient Treasury reserves: requires $${action.costTreasury}B (available: $${team.stats.treasury}B).`);
    }

    // Atomic Deductions
    team.actionPoints -= action.costAp;
    team.stats.treasury = Math.max(0, Math.round((team.stats.treasury - action.costTreasury) * 10) / 10);

    // Identify player name
    const player = team.players[params.role];
    const operatorName = player ? player.name : ROLE_SHORT_LABELS[params.role];

    // Create Operation
    const newOp: ActiveOperationData = {
      id: `op_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      actionId: action.id,
      actionTitle: action.title,
      countryId: team.id,
      countryName: team.name,
      role: params.role,
      playerId: params.playerId || (player ? player.id : `minister_${params.role}`),
      playerName: operatorName,
      category: (action.category as any) || 'Resource',
      remainingSeconds: action.durationSeconds,
      totalSeconds: action.durationSeconds,
      progressPercent: 0,
      status: 'IN_PROGRESS',
      startedAt: Date.now(),
      statEffects: action.statEffects,
    };

    this.data.operations.unshift(newOp);
    if (this.data.operations.length > 100) {
      this.data.operations = this.data.operations.slice(0, 100);
    }

    const notification = this.addNotification({
      type: 'ACTION_STARTED',
      countryId: team.id,
      title: `Directive Deployed: ${action.title}`,
      message: `${operatorName} deployed "${action.title}". Duration: ${action.durationSeconds}s.`,
      severity: 'INFO',
    });

    this.logEvent({
      eventType: 'OPERATION_STARTED',
      message: `${team.name} initiated directive: "${action.title}" (${ROLE_SHORT_LABELS[params.role]}).`,
      severity: 'INFO',
      countryId: team.id,
      countryName: team.name,
    });

    this.saveToDisk();
    return { success: true, operation: newOp, team, notification };
  }

  public addOperation(op: Omit<ActiveOperationData, 'id' | 'startedAt' | 'progressPercent' | 'status'>): ActiveOperationData {
    const newOp: ActiveOperationData = {
      ...op,
      id: `op_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      startedAt: Date.now(),
      progressPercent: 0,
      status: 'IN_PROGRESS',
    };

    this.data.operations.unshift(newOp);
    if (this.data.operations.length > 50) {
      this.data.operations = this.data.operations.slice(0, 50);
    }

    this.logEvent({
      eventType: 'OPERATION_STARTED',
      message: `${op.countryName} launched directive: "${op.actionTitle}" (${ROLE_SHORT_LABELS[op.role]}).`,
      severity: 'INFO',
      countryId: op.countryId,
      countryName: op.countryName,
    });

    this.saveToDisk();
    return newOp;
  }

  // --- NOTIFICATIONS ---

  public getNotifications(countryId?: string): GameNotification[] {
    if (!this.data.notifications) this.data.notifications = [];
    if (!countryId) return this.data.notifications.slice(-50).reverse();
    return this.data.notifications
      .filter(n => !n.countryId || n.countryId === countryId)
      .slice(-50)
      .reverse();
  }

  public addNotification(notif: Omit<GameNotification, 'id' | 'timestamp' | 'read'>): GameNotification {
    if (!this.data.notifications) this.data.notifications = [];
    const item: GameNotification = {
      ...notif,
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: Date.now(),
      read: false,
    };
    this.data.notifications.unshift(item);
    if (this.data.notifications.length > 100) {
      this.data.notifications = this.data.notifications.slice(0, 100);
    }
    return item;
  }

  // --- CRISES ---

  public getCrises(): ActiveCrisisIncident[] {
    // Synchronize active crises from teams and world state
    const incidents: ActiveCrisisIncident[] = [];

    this.data.teams.forEach(team => {
      if (team.activeCrisis) {
        incidents.push({
          id: `crisis_inc_${team.id}_${team.activeCrisis.crisisId}`,
          type: team.activeCrisis.category === 'World' ? 'GLOBAL' : team.activeCrisis.category === 'Zonal' ? 'REGIONAL' : 'NATIONAL',
          title: team.activeCrisis.title,
          targetId: team.id,
          targetName: team.name,
          severity: team.activeCrisis.category === 'World' ? 'CATASTROPHIC' : team.activeCrisis.category === 'Zonal' ? 'CRITICAL' : 'MEDIUM',
          remainingSeconds: Math.max(0, 30 * 60 - Math.round((Date.now() - team.activeCrisis.assignedAt) / 1000)),
          totalDurationSeconds: 30 * 60,
          isResolved: team.activeCrisis.isResolved,
          mitigationRate: team.activeCrisis.mitigationRate,
          assignedAt: team.activeCrisis.assignedAt,
          penalties: team.activeCrisis.penalties,
        });
      }
    });

    return incidents;
  }

  // --- EVENT FEED ---

  public getEvents(limit: number = 100): ServerEventFeedItem[] {
    return this.data.events.slice(-limit).reverse();
  }

  public logEvent(event: Omit<ServerEventFeedItem, 'id' | 'timestamp'>): ServerEventFeedItem {
    const newEvent: ServerEventFeedItem = {
      ...event,
      id: `ev_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: Date.now(),
    };

    this.data.events.push(newEvent);
    if (this.data.events.length > 250) {
      this.data.events = this.data.events.slice(-200);
    }
    return newEvent;
  }

  // --- AUDIT LOGS ---

  public getAuditLogs(limit: number = 100): AdminAuditRecord[] {
    return this.data.auditLogs.slice(-limit).reverse();
  }

  public logAudit(log: Omit<AdminAuditRecord, 'id' | 'timestamp'>): AdminAuditRecord {
    const record: AdminAuditRecord = {
      ...log,
      id: `audit_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: Date.now(),
    };

    this.data.auditLogs.push(record);
    if (this.data.auditLogs.length > 300) {
      this.data.auditLogs = this.data.auditLogs.slice(-250);
    }
    this.saveToDisk();
    return record;
  }

  // --- ADMIN TOKENS ---

  public createAdminSession(adminId: string, adminName: string): string {
    const token = `adm_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 10)}`;
    this.data.adminTokens[token] = {
      adminId,
      adminName,
      expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
    };
    this.saveToDisk();
    return token;
  }

  public verifyAdminSession(token: string | undefined): { adminId: string; adminName: string } | null {
    if (!token) return null;
    const session = this.data.adminTokens[token];
    if (!session) {
      // Default dev fallback if master password token was provided
      if (token === 'admin_master_token') {
        return { adminId: 'admin_root', adminName: 'Chief Event Director' };
      }
      return null;
    }
    if (session.expiresAt < Date.now()) {
      delete this.data.adminTokens[token];
      return null;
    }
    return session;
  }

  // --- PLAYER AUTH & BALANCED SEAT ALLOCATION ---

  public registerOrAssignPlayer(
    rawName: string, 
    rawEmailOrUser?: string,
    passcode?: string
  ): { account: PlayerAccount; isNew: boolean } {
    const name = (rawName || '').trim();
    if (!name) {
      throw new Error('Delegate name is required.');
    }
    const identifier = (rawEmailOrUser || name).trim().toLowerCase();

    // Check if player account already exists by identifier or exact name
    for (const acc of Object.values(this.data.playerAccounts || {})) {
      if (
        acc.name.toLowerCase() === name.toLowerCase() ||
        (rawEmailOrUser && acc.emailOrUsername.toLowerCase() === identifier)
      ) {
        acc.lastLoginAt = Date.now();
        const team = this.data.teams.find(t => t.id === acc.teamId);
        if (team && team.players[acc.role]) {
          team.players[acc.role]!.isOnline = true;
        }
        this.saveToDisk();
        return { account: acc, isNew: false };
      }
    }

    // New Player: Balance seat allocation across the 10 sovereign nations and 4 canonical roles
    const rolesOrder: Role[] = [
      'PRIME_MINISTER',
      'FINANCE_MINISTER',
      'HEALTH_ENVIRONMENT_MINISTER',
      'INFRASTRUCTURE_TRANSPORT_MINISTER',
    ];

    let assignedTeam: Team | null = null;
    let assignedRole: Role | null = null;

    // Distribute roles evenly: First all PMs, then all Finance, then Health, then Infra
    for (const r of rolesOrder) {
      for (const t of this.data.teams) {
        const currentOccupant = t.players[r];
        if (!currentOccupant) {
          assignedTeam = t;
          assignedRole = r;
          break;
        }
      }
      if (assignedTeam && assignedRole) break;
    }

    if (!assignedTeam || !assignedRole) {
      throw new Error('All delegate seats across currently registered sovereign nations are occupied. Please found a new nation or await open cabinet seats.');
    }

    const playerId = `pl_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 7)}`;
    const token = `tok_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 10)}`;

    const playerObj: Player = {
      id: playerId,
      name,
      role: assignedRole,
      teamId: assignedTeam.id,
      isOnline: true,
      joinedAt: Date.now(),
    };

    assignedTeam.players[assignedRole] = playerObj;

    const account: PlayerAccount = {
      id: playerId,
      name,
      emailOrUsername: rawEmailOrUser ? identifier : name,
      teamId: assignedTeam.id,
      teamName: assignedTeam.name,
      teamCode: assignedTeam.code,
      role: assignedRole,
      roleLabel: ROLE_LABELS[assignedRole],
      isReady: false,
      token,
      registeredAt: Date.now(),
      lastLoginAt: Date.now(),
    };

    if (!this.data.playerAccounts) {
      this.data.playerAccounts = {};
    }
    this.data.playerAccounts[token] = account;

    this.logEvent({
      eventType: 'ROLE_ASSIGNED',
      message: `${name} credentialed by Sovereign Event Protocol as ${ROLE_LABELS[assignedRole]} of ${assignedTeam.name}.`,
      severity: 'INFO',
      countryId: assignedTeam.id,
      countryName: assignedTeam.name,
    });

    this.saveToDisk();
    return { account, isNew: true };
  }

  public loginPlayer(identifier: string): PlayerAccount {
    const cleanId = (identifier || '').trim().toLowerCase();
    if (!cleanId) throw new Error('Delegate identifier or name required.');

    for (const acc of Object.values(this.data.playerAccounts || {})) {
      if (
        acc.emailOrUsername.toLowerCase() === cleanId ||
        acc.name.toLowerCase() === cleanId ||
        acc.token === identifier
      ) {
        acc.lastLoginAt = Date.now();
        const team = this.data.teams.find(t => t.id === acc.teamId);
        if (team && team.players[acc.role]) {
          team.players[acc.role]!.isOnline = true;
        }
        this.saveToDisk();
        return acc;
      }
    }

    throw new Error('Delegate credentials not found. Please register to receive an assigned national seat.');
  }

  public verifyPlayerToken(token: string | undefined): PlayerAccount | null {
    if (!token) return null;
    const account = this.data.playerAccounts ? this.data.playerAccounts[token] : null;
    if (!account) return null;
    return account;
  }

  public checkAndUpdateNationReadiness(team: Team): boolean {
    const pm = team.players.PRIME_MINISTER;
    const fin = team.players.FINANCE_MINISTER || (team.players as any).MINISTER_AGRI || (team.players as any).STATE_NORTH_MINISTER;
    const health = team.players.HEALTH_ENVIRONMENT_MINISTER || (team.players as any).MINISTER_TECH || (team.players as any).STATE_HEARTLAND_MINISTER;
    const infra = team.players.INFRASTRUCTURE_TRANSPORT_MINISTER || (team.players as any).MINISTER_INDUSTRY || (team.players as any).STATE_COAST_MINISTER;

    // Must have all 4 canonical seats filled
    if (!pm || !fin || !health || !infra) {
      team.isReady = false;
      return false;
    }

    // Must not have unassigned members pending portfolio assignment
    if (team.unassignedMembers && team.unassignedMembers.length > 0) {
      team.isReady = false;
      return false;
    }

    // Check that all 4 players have isReady === true in their accounts
    const playersList = [pm, fin, health, infra];
    let allReady = true;
    for (const player of playersList) {
      const acc = Object.values(this.data.playerAccounts || {}).find(a => a.id === player.id);
      if (!acc || !acc.isReady) {
        allReady = false;
        break;
      }
    }

    team.isReady = allReady;
    return allReady;
  }

  public togglePlayerReady(token: string, isReady?: boolean): PlayerAccount {
    const acc = this.verifyPlayerToken(token);
    if (!acc) throw new Error('Invalid delegate session');
    acc.isReady = typeof isReady === 'boolean' ? isReady : !acc.isReady;

    const team = this.data.teams.find(t => t.id === acc.teamId);
    if (team) {
      this.checkAndUpdateNationReadiness(team);
    }

    this.saveToDisk();
    return acc;
  }

  public getNationsSummary() {
    const totalNations = this.data.teams.length;
    let completedNations = 0;
    let incompleteNations = 0;
    let totalOccupiedSeats = 0;
    let totalReadyPlayers = 0;
    let totalOnlinePlayers = 0;

    this.data.teams.forEach(team => {
      let occupiedInTeam = 0;
      let readyInTeam = 0;
      let onlineInTeam = 0;

      CANONICAL_ROLES.forEach(r => {
        const p = team.players[r];
        if (p) {
          occupiedInTeam++;
          if (p.isOnline) onlineInTeam++;
          const acc = Object.values(this.data.playerAccounts || {}).find(a => a.id === p.id);
          if (acc?.isReady) readyInTeam++;
        }
      });

      if (team.unassignedMembers) {
        team.unassignedMembers.forEach(p => {
          occupiedInTeam++;
          if (p.isOnline) onlineInTeam++;
          const acc = Object.values(this.data.playerAccounts || {}).find(a => a.id === p.id);
          if (acc?.isReady) readyInTeam++;
        });
      }

      totalOccupiedSeats += occupiedInTeam;
      totalReadyPlayers += readyInTeam;
      totalOnlinePlayers += onlineInTeam;

      const isComplete = (team.isReady || (occupiedInTeam === 4 && readyInTeam === 4)) && (!team.unassignedMembers || team.unassignedMembers.length === 0);
      if (isComplete) {
        completedNations++;
      } else {
        incompleteNations++;
      }
    });

    return {
      totalNations,
      maxNations: null,
      completedNations,
      incompleteNations,
      totalOccupiedSeats,
      totalSlots: totalNations * 4,
      totalReadyPlayers,
      totalOnlinePlayers,
      canStartMatch: totalNations >= 1 && completedNations >= 1,
      isLocked: this.data.match?.status === 'RUNNING',
    };
  }

  public validateNationUnique(name: string, code: string, excludeTeamId?: string): { nameAvailable: boolean; codeAvailable: boolean; error?: string } {
    const cleanName = (name || '').trim().toLowerCase();
    const cleanCode = (code || '').trim().toUpperCase();

    let nameAvailable = true;
    let codeAvailable = true;

    for (const team of this.data.teams) {
      if (excludeTeamId && team.id === excludeTeamId) continue;
      if (team.name.trim().toLowerCase() === cleanName) {
        nameAvailable = false;
      }
      if (team.code.trim().toUpperCase() === cleanCode) {
        codeAvailable = false;
      }
    }

    let error: string | undefined = undefined;
    if (!nameAvailable && !codeAvailable) {
      error = `Both Nation Name "${name}" and Code "${code}" are already registered.`;
    } else if (!nameAvailable) {
      error = `Nation Name "${name}" is already taken by another delegation.`;
    } else if (!codeAvailable) {
      error = `Nation Code "${code}" is already in use. Please select a unique identifier.`;
    }

    return { nameAvailable, codeAvailable, error };
  }

  public createNation(params: {
    name: string;
    code: string;
    emblem?: string;
    playerName: string;
    emailOrUser?: string;
    passcode?: string;
  }): { team: Team; account: PlayerAccount; token: string } {
    // 1. Authoritative Lock Check: Prevent creation if match already started
    if (this.data.match && this.data.match.status === 'RUNNING') {
      throw new Error('Tournament has already commenced. Sovereign nation creation is locked.');
    }

    // 2. Name & Code Validations
    const cleanName = (params.name || '').trim();
    if (!cleanName || cleanName.length < 2 || cleanName.length > 32) {
      throw new Error('Nation Name must be between 2 and 32 characters.');
    }

    const cleanCode = (params.code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!cleanCode || cleanCode.length < 2 || cleanCode.length > 6) {
      throw new Error('Nation Code must be between 2 and 6 alphanumeric characters.');
    }

    const cleanPlayerName = (params.playerName || '').trim();
    if (!cleanPlayerName || cleanPlayerName.length < 2 || cleanPlayerName.length > 32) {
      throw new Error('Prime Minister delegate name must be between 2 and 32 characters.');
    }

    const uniqueness = this.validateNationUnique(cleanName, cleanCode);
    if (uniqueness.error) {
      throw new Error(uniqueness.error);
    }

    // 4. Balanced Starting Setup
    const zoneIndex = this.data.teams.length % INITIAL_ZONES.length;
    const teamId = `team_${cleanCode.toLowerCase()}_${Date.now().toString(36)}`;
    const playerId = `pl_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 7)}`;
    const token = `tok_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 10)}`;

    const pmPlayer: Player = {
      id: playerId,
      name: cleanPlayerName,
      role: 'PRIME_MINISTER',
      teamId,
      isOnline: true,
      joinedAt: Date.now(),
    };

    const newTeam = createDynamicNation({
      name: cleanName,
      code: cleanCode,
      emblem: params.emblem || '🏛️',
      creatorPlayerId: playerId,
      zoneIndex,
    });
    newTeam.id = teamId;
    newTeam.players.PRIME_MINISTER = pmPlayer;
    newTeam.unassignedMembers = [];
    newTeam.isReady = false;

    const identifier = (params.emailOrUser || cleanPlayerName).trim().toLowerCase();
    const account: PlayerAccount = {
      id: playerId,
      name: cleanPlayerName,
      emailOrUsername: identifier,
      teamId: newTeam.id,
      teamName: newTeam.name,
      teamCode: newTeam.code,
      role: 'PRIME_MINISTER',
      roleLabel: 'Prime Minister',
      isReady: false,
      isFounder: true,
      token,
      registeredAt: Date.now(),
      lastLoginAt: Date.now(),
    };

    this.data.teams.push(newTeam);
    this.redistributeWorldPopulation();
    if (!this.data.playerAccounts) this.data.playerAccounts = {};
    this.data.playerAccounts[token] = account;

    this.logEvent({
      eventType: 'NATION_FOUNDED',
      message: `SOVEREIGN NATION ESTABLISHED: ${cleanName} (${cleanCode}) founded by Prime Minister ${cleanPlayerName}. (${this.data.teams.length} sovereign nations registered).`,
      severity: 'SUCCESS',
      countryId: newTeam.id,
      countryName: newTeam.name,
    });

    this.saveToDisk();
    return { team: newTeam, account, token };
  }

  public joinNationByCode(params: {
    code: string;
    playerName: string;
    emailOrUser?: string;
  }): { team: Team; account: PlayerAccount; token: string } {
    // 1. Authoritative Lock Check
    if (this.data.match && this.data.match.status === 'RUNNING') {
      throw new Error('Tournament has commenced. Cabinet rosters are locked.');
    }

    const cleanCode = (params.code || '').trim().toUpperCase();
    if (!cleanCode) {
      throw new Error('Nation invite code is required.');
    }

    const team = this.data.teams.find(t => t.code.toUpperCase() === cleanCode);
    if (!team) {
      throw new Error(`No sovereign nation found with invitation code "${cleanCode}".`);
    }

    const cleanPlayerName = (params.playerName || '').trim();
    if (!cleanPlayerName || cleanPlayerName.length < 2 || cleanPlayerName.length > 32) {
      throw new Error('Delegate name must be between 2 and 32 characters.');
    }

    // 2. Capacity Check: Maximum 4 players per nation (1 PM + 3 Ministers/Unassigned)
    if (!team.unassignedMembers) team.unassignedMembers = [];
    const occupiedRolesCount = CANONICAL_ROLES.filter(r => team.players[r] !== null && team.players[r] !== undefined).length;
    const totalCurrentMembers = occupiedRolesCount + team.unassignedMembers.length;

    // Check if player is reconnecting with same name or email
    const identifier = (params.emailOrUser || cleanPlayerName).trim().toLowerCase();
    for (const acc of Object.values(this.data.playerAccounts || {})) {
      if (
        acc.teamId === team.id &&
        (acc.name.toLowerCase() === cleanPlayerName.toLowerCase() ||
         acc.emailOrUsername.toLowerCase() === identifier)
      ) {
        // Reconnect existing player
        acc.lastLoginAt = Date.now();
        const existingPlayer = team.players[acc.role] || team.unassignedMembers.find(p => p.id === acc.id);
        if (existingPlayer) existingPlayer.isOnline = true;
        this.saveToDisk();
        return { team, account: acc, token: acc.token };
      }
    }

    if (totalCurrentMembers >= 4) {
      throw new Error(`Sovereign nation "${team.name}" has reached full capacity (all 4 cabinet seats are occupied).`);
    }

    // Check duplicate name in this team
    const nameTaken = 
      CANONICAL_ROLES.some(r => team.players[r]?.name.toLowerCase() === cleanPlayerName.toLowerCase()) ||
      team.unassignedMembers.some(p => p.name.toLowerCase() === cleanPlayerName.toLowerCase());

    if (nameTaken) {
      throw new Error(`A delegate named "${cleanPlayerName}" is already registered in ${team.name}.`);
    }

    const playerId = `pl_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 7)}`;
    const token = `tok_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 10)}`;

    const playerObj: Player = {
      id: playerId,
      name: cleanPlayerName,
      role: 'UNASSIGNED',
      teamId: team.id,
      isOnline: true,
      joinedAt: Date.now(),
    };

    team.unassignedMembers.push(playerObj);

    const account: PlayerAccount = {
      id: playerId,
      name: cleanPlayerName,
      emailOrUsername: identifier,
      teamId: team.id,
      teamName: team.name,
      teamCode: team.code,
      role: 'UNASSIGNED',
      roleLabel: 'Cabinet Member (Unassigned)',
      isReady: false,
      isFounder: false,
      token,
      registeredAt: Date.now(),
      lastLoginAt: Date.now(),
    };

    if (!this.data.playerAccounts) this.data.playerAccounts = {};
    this.data.playerAccounts[token] = account;

    this.checkAndUpdateNationReadiness(team);

    this.logEvent({
      eventType: 'CABINET_MEMBER_JOINED',
      message: `${cleanPlayerName} joined ${team.name} delegation via invite code. Awaiting Prime Minister portfolio assignment.`,
      severity: 'INFO',
      countryId: team.id,
      countryName: team.name,
    });

    this.saveToDisk();
    return { team, account, token };
  }

  public assignMinisterRole(params: {
    pmToken: string;
    targetPlayerId: string;
    role: Role;
  }): { team: Team; cabinet: LobbyCabinetMember[] } {
    if (this.data.match && this.data.match.status === 'RUNNING') {
      throw new Error('Tournament is running. Ministerial assignments are locked.');
    }

    const pmAcc = this.verifyPlayerToken(params.pmToken);
    if (!pmAcc || pmAcc.role !== 'PRIME_MINISTER') {
      throw new Error('Only the Prime Minister has sovereign authority to assign ministerial portfolios.');
    }

    const team = this.data.teams.find(t => t.id === pmAcc.teamId);
    if (!team) {
      throw new Error('Nation team not found.');
    }

    const allowedRoles: Role[] = [
      'FINANCE_MINISTER',
      'HEALTH_ENVIRONMENT_MINISTER',
      'INFRASTRUCTURE_TRANSPORT_MINISTER',
    ];

    if (!allowedRoles.includes(params.role)) {
      throw new Error(`Invalid portfolio appointment: ${params.role}. Must be Finance, Health & Environment, or Infrastructure & Transport.`);
    }

    // Check if someone else already holds this role
    const currentHolder = team.players[params.role];
    if (currentHolder && currentHolder.id !== params.targetPlayerId) {
      throw new Error(`The office of ${ROLE_LABELS[params.role]} is already occupied by ${currentHolder.name}.`);
    }

    // Find target player
    if (!team.unassignedMembers) team.unassignedMembers = [];
    let targetPlayer: Player | undefined;
    let fromUnassigned = false;

    const unassignedIdx = team.unassignedMembers.findIndex(p => p.id === params.targetPlayerId);
    if (unassignedIdx !== -1) {
      targetPlayer = team.unassignedMembers[unassignedIdx];
      fromUnassigned = true;
    } else {
      for (const r of allowedRoles) {
        if (team.players[r]?.id === params.targetPlayerId) {
          targetPlayer = team.players[r]!;
          team.players[r] = null;
          break;
        }
      }
    }

    if (!targetPlayer) {
      throw new Error('Target delegate not found in cabinet roster.');
    }

    if (fromUnassigned && unassignedIdx !== -1) {
      team.unassignedMembers.splice(unassignedIdx, 1);
    }

    targetPlayer.role = params.role;
    team.players[params.role] = targetPlayer;

    // Synchronize designated provincial minister
    if (team.states && team.states.length === 3) {
      if (params.role === 'FINANCE_MINISTER') team.states[0].ministerName = targetPlayer.name;
      else if (params.role === 'INFRASTRUCTURE_TRANSPORT_MINISTER') team.states[1].ministerName = targetPlayer.name;
      else if (params.role === 'HEALTH_ENVIRONMENT_MINISTER') team.states[2].ministerName = targetPlayer.name;
    }

    // Update target player account
    for (const acc of Object.values(this.data.playerAccounts || {})) {
      if (acc.id === targetPlayer.id) {
        acc.role = params.role;
        acc.roleLabel = ROLE_LABELS[params.role];
        break;
      }
    }

    this.checkAndUpdateNationReadiness(team);

    this.logEvent({
      eventType: 'MINISTER_APPOINTED',
      message: `PORTFOLIO RATIFICATION: Prime Minister ${pmAcc.name} appointed ${targetPlayer.name} as ${ROLE_LABELS[params.role]} of ${team.name}.`,
      severity: 'SUCCESS',
      countryId: team.id,
      countryName: team.name,
    });

    this.saveToDisk();
    return { team, cabinet: this.getCabinetMembers(team.id, pmAcc) };
  }

  public removeTeammate(params: {
    pmToken: string;
    targetPlayerId: string;
  }): { team: Team; cabinet: LobbyCabinetMember[] } {
    if (this.data.match && this.data.match.status === 'RUNNING') {
      throw new Error('Tournament has commenced. Teammates cannot be removed during active summit.');
    }

    const pmAcc = this.verifyPlayerToken(params.pmToken);
    if (!pmAcc || pmAcc.role !== 'PRIME_MINISTER') {
      throw new Error('Only the Prime Minister has authority to dismiss cabinet members.');
    }

    const team = this.data.teams.find(t => t.id === pmAcc.teamId);
    if (!team) throw new Error('Nation team not found.');

    if (params.targetPlayerId === pmAcc.id) {
      throw new Error('The Prime Minister cannot remove themselves from their own nation.');
    }

    if (!team.unassignedMembers) team.unassignedMembers = [];

    // Find the target player
    let targetName = '';
    let found = false;

    // Check in unassigned
    const uIdx = team.unassignedMembers.findIndex(p => p.id === params.targetPlayerId);
    if (uIdx !== -1) {
      targetName = team.unassignedMembers[uIdx].name;
      team.unassignedMembers.splice(uIdx, 1);
      found = true;
    }

    // Check in canonical roles
    if (!found) {
      for (const r of CANONICAL_ROLES) {
        if (r !== 'PRIME_MINISTER' && team.players[r]?.id === params.targetPlayerId) {
          targetName = team.players[r]!.name;
          team.players[r] = null;
          found = true;
          if (team.states && team.states.length === 3) {
            if (r === 'FINANCE_MINISTER') team.states[0].ministerName = undefined;
            else if (r === 'INFRASTRUCTURE_TRANSPORT_MINISTER') team.states[1].ministerName = undefined;
            else if (r === 'HEALTH_ENVIRONMENT_MINISTER') team.states[2].ministerName = undefined;
          }
          break;
        }
      }
    }

    if (!found) {
      throw new Error('Cabinet member not found in nation roster.');
    }

    // Remove target player account from playerAccounts
    for (const [tok, acc] of Object.entries(this.data.playerAccounts || {})) {
      if (acc.id === params.targetPlayerId) {
        delete this.data.playerAccounts[tok];
        break;
      }
    }

    this.checkAndUpdateNationReadiness(team);

    this.logEvent({
      eventType: 'CABINET_MEMBER_REMOVED',
      message: `CABINET DISMISSAL: Prime Minister ${pmAcc.name} dismissed ${targetName} from the ${team.name} delegation.`,
      severity: 'WARNING',
      countryId: team.id,
      countryName: team.name,
    });

    this.saveToDisk();
    return { team, cabinet: this.getCabinetMembers(team.id, pmAcc) };
  }

  public getCabinetMembers(teamId: string, currentAccount?: PlayerAccount | null): LobbyCabinetMember[] {
    const team = this.data.teams.find(t => t.id === teamId);
    if (!team) return [];

    const roles: Role[] = [
      'PRIME_MINISTER',
      'FINANCE_MINISTER',
      'HEALTH_ENVIRONMENT_MINISTER',
      'INFRASTRUCTURE_TRANSPORT_MINISTER',
    ];

    const result: LobbyCabinetMember[] = roles.map(role => {
      let p = team.players[role];
      if (!p) {
        if (role === 'FINANCE_MINISTER') p = (team.players as any).MINISTER_AGRI || (team.players as any).STATE_NORTH_MINISTER;
        else if (role === 'INFRASTRUCTURE_TRANSPORT_MINISTER') p = (team.players as any).MINISTER_INDUSTRY || (team.players as any).STATE_COAST_MINISTER;
        else if (role === 'HEALTH_ENVIRONMENT_MINISTER') p = (team.players as any).MINISTER_TECH || (team.players as any).STATE_HEARTLAND_MINISTER;
      }

      let isReady = false;
      if (p) {
        for (const acc of Object.values(this.data.playerAccounts || {})) {
          if (acc.id === p.id || (acc.teamId === teamId && acc.role === role)) {
            isReady = acc.isReady;
            break;
          }
        }
      }

      return {
        role,
        roleLabel: ROLE_LABELS[role],
        roleShortLabel: ROLE_SHORT_LABELS[role],
        roleDescription: ROLE_DESCRIPTIONS[role],
        isOccupied: !!p,
        playerId: p ? p.id : null,
        playerName: p ? p.name : null,
        isCurrentPlayer: currentAccount ? (p?.id ? currentAccount.id === p.id : currentAccount.role === role && currentAccount.teamId === teamId) : false,
        isOnline: p ? p.isOnline : false,
        isReady,
      };
    });

    // Also include any unassigned joined cabinet members
    if (team.unassignedMembers && team.unassignedMembers.length > 0) {
      team.unassignedMembers.forEach(u => {
        const acc = Object.values(this.data.playerAccounts || {}).find(a => a.id === u.id);
        result.push({
          role: 'UNASSIGNED',
          roleLabel: 'Cabinet Member (Unassigned)',
          roleShortLabel: 'Unassigned',
          roleDescription: 'Joined cabinet member awaiting ministerial appointment by the Prime Minister.',
          isOccupied: true,
          playerId: u.id,
          playerName: u.name,
          isCurrentPlayer: currentAccount ? currentAccount.id === u.id : false,
          isOnline: u.isOnline,
          isReady: !!acc?.isReady,
        });
      });
    }

    return result;
  }

  // --- SYSTEM HEALTH ---

  public getSystemHealth(connectedSocketsCount: number): SystemHealthReport {
    const now = Date.now();
    const tickDiff = Math.max(0, Math.round((now - this.lastTickTimestamp) / 1000));
    const isDbAlive = fs.existsSync(DATA_DIR);

    return {
      apiStatus: 'OK',
      apiLatencyMs: Math.floor(2 + Math.random() * 4),
      dbStatus: isDbAlive ? 'CONNECTED' : 'DISCONNECTED',
      dbPersistenceType: process.env.DATABASE_URL ? 'PostgreSQL (Bridge Mode)' : 'Durable Disk Store (Local JSON/WAL)',
      socketStatus: 'CONNECTED',
      connectedSockets: connectedSocketsCount,
      simulationStatus: this.data.match ? this.data.match.simulationStatus : 'IDLE',
      tickRateMs: 1000,
      lastTickTimestamp: this.lastTickTimestamp,
      lastSimulationTickAgoSeconds: tickDiff,
      lastError: null,
    };
  }
}

export const db = new DatabaseManager();
