import {
  AdminMatchState,
  CountryStats,
  DevelopmentAction,
  ActiveOperationData,
  GamePhase,
  GameNotification,
  MatchStatus,
  Player,
  PlayerAccount,
  Role,
  ScoreBreakdown,
  ServerAuditLog,
  ServerEventFeedItem,
  Team,
  PHASE_DURATIONS,
  PHASE_NAMES,
} from '../types.js';
import { DEVELOPMENT_ACTIONS, getActionById, getActionsForRole } from '../data/actions.js';
import { createBalancedTeams, INITIAL_TEAMS } from '../data/teams.js';
import { GENERAL_CRISES_POOL, ZONAL_CRISES_POOL, WORLD_COUNCIL_RESOLUTIONS_POOL } from '../data/crises.js';
import { calculateTeamScores, computeFinalAwards } from '../utils/scoring.js';

export interface TickResult {
  ticked: boolean;
  gameTimeSeconds: number;
  phaseTimeRemaining: number;
  completedOperations: ActiveOperationData[];
  phaseChanged: boolean;
  newPhase?: GamePhase;
  notifications: GameNotification[];
  economicTickExecuted: boolean;
}

export class GameEngine {
  private match: AdminMatchState | null = null;
  private teams: Team[] = [];
  private operations: ActiveOperationData[] = [];
  private events: ServerEventFeedItem[] = [];
  private auditLogs: ServerAuditLog[] = [];
  private notifications: GameNotification[] = [];
  private lastEconomicTick: number = 0;

  constructor(initialData?: {
    match: AdminMatchState | null;
    teams: Team[];
    operations: ActiveOperationData[];
    events: ServerEventFeedItem[];
    auditLogs: ServerAuditLog[];
  }) {
    if (initialData) {
      this.match = initialData.match;
      this.teams = initialData.teams || [];
      this.operations = initialData.operations || [];
      this.events = initialData.events || [];
      this.auditLogs = initialData.auditLogs || [];
    } else {
      this.teams = [];
    }
  }

  // ==========================================
  // MATCH LIFECYCLE MANAGEMENT
  // ==========================================

  public getMatch(): AdminMatchState | null {
    return this.match;
  }

  public getTeams(): Team[] {
    return this.teams;
  }

  public getTeam(teamId: string): Team | undefined {
    return this.teams.find((t) => t.id === teamId);
  }

  public getOperations(teamId?: string): ActiveOperationData[] {
    if (teamId) {
      return this.operations.filter((op) => op.countryId === teamId);
    }
    return this.operations;
  }

  public getEvents(limit: number = 50): ServerEventFeedItem[] {
    return this.events.slice(0, limit);
  }

  public getNotifications(teamId?: string, limit: number = 30): GameNotification[] {
    if (teamId) {
      return this.notifications.filter((n) => !n.countryId || n.countryId === teamId).slice(0, limit);
    }
    return this.notifications.slice(0, limit);
  }

  public getAuditLogs(limit: number = 50): ServerAuditLog[] {
    return this.auditLogs.slice(0, limit);
  }

  public initMatch(name: string = 'ChainQuest Global Summit 2026', adminId: string = 'admin_root', adminName: string = 'Tournament Director', seed?: string): AdminMatchState {
    this.teams = this.teams || [];
    this.operations = [];

    const newMatch: AdminMatchState = {
      id: `match_cq_${Date.now().toString(36)}`,
      name,
      status: 'LOBBY_WAITING',
      phase: 'SETUP',
      gameTimeSeconds: 0,
      phaseTimeRemaining: PHASE_DURATIONS.SETUP,
      isTimerRunning: false,
      simulationStatus: 'IDLE',
      threatMeter: 0,
      globalFund: 0,
      showLeaderboard: false,
      announcement: null,
      createdAt: Date.now(),
      startedAt: null,
      endedAt: null,
      lastTickTime: Date.now(),
      activeZoneCrises: {},
    };

    this.match = newMatch;

    this.logEvent({
      eventType: 'GAME_INITIALIZED',
      message: `New sovereign tournament "${name}" created with dynamic sovereign nations. Standing by in Cabinet Lobby.`,
      severity: 'INFO',
    });

    this.addNotification({
      type: 'WORLD_EVENT',
      title: 'Tournament Commissioned',
      message: `Sovereign summit "${name}" initialized. Dynamic sovereign cabinets ready for assembly.`,
      severity: 'INFO',
    });

    this.logAudit({
      adminId,
      adminName,
      action: 'INIT_MATCH',
      target: newMatch.id,
      result: 'SUCCESS',
      details: `Initialized match "${name}" with dynamic sovereign nations (unlimited registration).`,
      ipAddress: '127.0.0.1',
    });

    return this.match;
  }

  public startMatch(adminId: string, adminName: string): AdminMatchState {
    if (!this.match) {
      this.initMatch('ChainQuest Global Summit', adminId, adminName);
    }

    this.match!.status = 'RUNNING';
    this.match!.simulationStatus = 'RUNNING';
    this.match!.isTimerRunning = true;
    this.match!.lastTickTime = Date.now();

    this.logEvent({
      eventType: 'TOURNAMENT_STARTED',
      message: `Tournament "${this.match!.name}" officially commenced! Phase 0: National Development is active.`,
      severity: 'SUCCESS',
    });

    this.addNotification({
      type: 'PHASE_CHANGE',
      title: 'Tournament Commenced',
      message: 'Phase 0: National Development has begun! Sovereign ministers may now issue national development directives.',
      severity: 'SUCCESS',
    });

    this.logAudit({
      adminId,
      adminName,
      action: 'START_MATCH',
      target: this.match!.id,
      result: 'SUCCESS',
      details: `Started tournament. Phase: ${this.match!.phase}`,
      ipAddress: '127.0.0.1',
    });

    return this.match!;
  }

  public pauseMatch(adminId: string, adminName: string): AdminMatchState {
    if (!this.match) throw new Error('No match initialized.');

    this.match.isTimerRunning = false;
    this.match.simulationStatus = 'PAUSED';

    this.logEvent({
      eventType: 'PHASE_CHANGED',
      message: `Tournament simulation paused by Game Master (${adminName}). All timers and operations frozen.`,
      severity: 'WARNING',
    });

    this.addNotification({
      type: 'WORLD_EVENT',
      title: 'Simulation Paused',
      message: 'The Game Master has paused the sovereign clock. Directives and countdowns are temporarily held.',
      severity: 'WARNING',
    });

    this.logAudit({
      adminId,
      adminName,
      action: 'PAUSE_MATCH',
      target: this.match.id,
      result: 'SUCCESS',
      details: 'Paused game timer and operations.',
      ipAddress: '127.0.0.1',
    });

    return this.match;
  }

  public resumeMatch(adminId: string, adminName: string): AdminMatchState {
    if (!this.match) throw new Error('No match initialized.');

    this.match.isTimerRunning = true;
    this.match.simulationStatus = 'RUNNING';
    this.match.lastTickTime = Date.now();

    this.logEvent({
      eventType: 'PHASE_CHANGED',
      message: `Tournament simulation resumed by Game Master (${adminName}). Clock active.`,
      severity: 'INFO',
    });

    this.addNotification({
      type: 'WORLD_EVENT',
      title: 'Simulation Resumed',
      message: 'The sovereign clock has resumed. Ministers may continue executing operations.',
      severity: 'INFO',
    });

    this.logAudit({
      adminId,
      adminName,
      action: 'RESUME_MATCH',
      target: this.match.id,
      result: 'SUCCESS',
      details: 'Resumed game clock.',
      ipAddress: '127.0.0.1',
    });

    return this.match;
  }

  public resetMatch(adminId: string, adminName: string): AdminMatchState {
    const matchName = this.match?.name || 'ChainQuest Global Summit 2026';
    this.teams = createBalancedTeams();
    this.operations = [];

    const newMatch: AdminMatchState = {
      id: `match_cq_${Date.now().toString(36)}`,
      name: matchName,
      status: 'LOBBY_WAITING',
      phase: 'SETUP',
      gameTimeSeconds: 0,
      phaseTimeRemaining: PHASE_DURATIONS.SETUP,
      isTimerRunning: false,
      simulationStatus: 'IDLE',
      threatMeter: 0,
      globalFund: 0,
      showLeaderboard: false,
      announcement: null,
      createdAt: Date.now(),
      startedAt: null,
      endedAt: null,
      lastTickTime: Date.now(),
      activeZoneCrises: {},
    };

    this.match = newMatch;

    this.logEvent({
      eventType: 'SYSTEM_RESET',
      message: `Match state reset to initial sovereign lobby by Game Master (${adminName}).`,
      severity: 'WARNING',
    });

    this.addNotification({
      type: 'WORLD_EVENT',
      title: 'Tournament Reset',
      message: 'The tournament has been reset to the lobby waiting phase.',
      severity: 'WARNING',
    });

    this.logAudit({
      adminId,
      adminName,
      action: 'RESET_MATCH',
      target: newMatch.id,
      result: 'SUCCESS',
      details: 'Reset match state, teams, and operations to baseline.',
      ipAddress: '127.0.0.1',
    });

    return this.match;
  }

  public setPhase(phase: GamePhase, adminId: string = 'system', adminName: string = 'System Authority'): AdminMatchState {
    if (!this.match) throw new Error('No match initialized.');

    this.match.phase = phase;
    this.match.phaseTimeRemaining = PHASE_DURATIONS[phase] || 20 * 60;

    // Trigger phase-specific behaviors
    if (phase === 'GENERAL_CRISIS') {
      this.match.status = 'CRISIS_PHASE';
      this.assignNationalCrises();
    } else if (phase === 'ZONAL_CRISIS') {
      this.match.status = 'CRISIS_PHASE';
      this.assignRegionalCrises();
    } else if (phase === 'WORLD_THREAT') {
      this.match.status = 'GLOBAL_THREAT';
      this.match.threatMeter = 25; // Base threat starts at 25%
    } else if (phase === 'FINAL_SCORING') {
      this.match.status = 'FINISHED';
      this.match.isTimerRunning = false;
      this.calculateAndApplyFinalScores();
    }

    const phaseLabel = PHASE_NAMES[phase] || phase;

    this.logEvent({
      eventType: 'PHASE_CHANGED',
      message: `Tournament advanced to ${phaseLabel}. Phase duration: ${Math.round(this.match.phaseTimeRemaining / 60)} minutes.`,
      severity: 'INFO',
    });

    this.addNotification({
      type: 'PHASE_CHANGE',
      title: `Phase Advanced: ${phaseLabel}`,
      message: `The world has entered ${phaseLabel}. Ministerial objectives updated.`,
      severity: 'INFO',
    });

    this.logAudit({
      adminId,
      adminName,
      action: 'CHANGE_PHASE',
      target: phase,
      result: 'SUCCESS',
      details: `Advanced tournament to ${phase}`,
      ipAddress: '127.0.0.1',
    });

    return this.match;
  }

  // ==========================================
  // ACTION / DIRECTIVE EXECUTION ENGINE
  // ==========================================

  public executeAction(params: {
    teamId: string;
    playerId: string;
    actionId: string;
    role: Role;
  }): { success: boolean; operation: ActiveOperationData; team: Team; notification: GameNotification } {
    const { teamId, playerId, actionId, role } = params;

    if (!this.match) {
      throw new Error('Tournament match has not been initialized yet.');
    }

    if (this.match.status !== 'RUNNING' && this.match.status !== 'CRISIS_PHASE' && this.match.status !== 'GLOBAL_THREAT') {
      throw new Error(`Actions cannot be submitted while match is ${this.match.status}. Please wait for match start.`);
    }

    if (!this.match.isTimerRunning) {
      throw new Error('Match simulation is currently paused. Directives cannot be submitted.');
    }

    // 1. Locate and validate team
    const team = this.getTeam(teamId);
    if (!team) {
      throw new Error(`Country with ID "${teamId}" was not found.`);
    }

    // 2. Locate action definition
    const action = getActionById(actionId);
    if (!action) {
      throw new Error(`Directive with ID "${actionId}" is unrecognized.`);
    }

    // 3. Verify ministerial role authorization
    const availableActions = getActionsForRole(role);
    const hasRoleAccess = availableActions.some((a) => a.id === action.id) || role === 'PRIME_MINISTER';
    if (!hasRoleAccess) {
      throw new Error(`Unauthorized directive: Your role as "${role}" cannot issue "${action.title}".`);
    }

    // 4. Check PM Approval requirement if set
    if (action.requiresPmApproval && role !== 'PRIME_MINISTER') {
      throw new Error(`National Strategic directive "${action.title}" requires Prime Minister decree.`);
    }

    // 5. Check conflicting active operations
    const teamOps = this.operations.filter((op) => op.countryId === teamId && op.status === 'IN_PROGRESS');
    if (teamOps.length >= 2) {
      throw new Error('Cabinet capacity reached: Your government already has 2 active operations in progress.');
    }

    const alreadyRunning = teamOps.some((op) => op.actionId === action.id);
    if (alreadyRunning) {
      throw new Error(`Directive "${action.title}" is already actively in progress for your nation.`);
    }

    // 6. Verify Resources (Treasury)
    if (action.costTreasury > 0 && team.stats.treasury < action.costTreasury) {
      throw new Error(
        `Insufficient Treasury reserves: "${action.title}" requires $${action.costTreasury}B, but ${team.name} only holds $${team.stats.treasury}B.`
      );
    }

    // 7. Verify Action Points
    if (team.actionPoints < action.costAp) {
      throw new Error(
        `Insufficient Action Points: Requires ${action.costAp} AP, but ${team.name} currently has ${team.actionPoints} AP.`
      );
    }

    // 8. ATOMIC DEDUCTION
    if (action.costTreasury > 0) {
      team.stats.treasury -= action.costTreasury;
    } else if (action.costTreasury < 0) {
      // Net gain (e.g. emergency debt reserve)
      team.stats.treasury += Math.abs(action.costTreasury);
    }
    team.actionPoints = Math.max(0, team.actionPoints - action.costAp);

    // 9. CREATE AUTHORITATIVE OPERATION
    const duration = action.durationSeconds || 20;
    const operation: ActiveOperationData = {
      id: `op_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      countryId: team.id,
      countryName: team.name,
      playerId,
      playerName: team.players[role]?.name || 'Minister',
      role,
      actionId: action.id,
      actionTitle: action.title,
      category: (action.category || 'Resource') as any,
      progressPercent: 0,
      totalSeconds: duration,
      remainingSeconds: duration,
      startedAt: Date.now(),
      costTreasury: action.costTreasury,
      costAp: action.costAp,
      statEffects: action.statEffects,
      status: 'IN_PROGRESS',
    };

    this.operations.push(operation);

    // 10. CREATE NOTIFICATION & EVENT LOG
    const notif: GameNotification = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: Date.now(),
      type: 'ACTION_STARTED',
      title: `Directive Commenced: ${action.title}`,
      message: `${team.name}'s ${role.replace(/_/g, ' ')} initiated "${action.title}". Duration: ${duration}s.`,
      countryId: team.id,
      countryName: team.name,
      role,
      severity: 'INFO',
    };
    this.addNotification(notif);

    this.logEvent({
      eventType: 'OPERATION_STARTED',
      message: `${team.name} (${role}): Launched directive "${action.title}" (-$${action.costTreasury}B, -${action.costAp} AP).`,
      severity: 'INFO',
      countryId: team.id,
      countryName: team.name,
    });

    return {
      success: true,
      operation,
      team,
      notification: notif,
    };
  }

  // ==========================================
  // AUTHORITATIVE SIMULATION TICK
  // ==========================================

  public tick(): TickResult {
    const result: TickResult = {
      ticked: false,
      gameTimeSeconds: 0,
      phaseTimeRemaining: 0,
      completedOperations: [],
      phaseChanged: false,
      notifications: [],
      economicTickExecuted: false,
    };

    if (!this.match || !this.match.isTimerRunning) {
      return result;
    }

    result.ticked = true;

    // 1. Advance Game Timers
    this.match.gameTimeSeconds += 1;
    if (this.match.phaseTimeRemaining > 0) {
      this.match.phaseTimeRemaining -= 1;
    }
    this.match.lastTickTime = Date.now();

    result.gameTimeSeconds = this.match.gameTimeSeconds;
    result.phaseTimeRemaining = this.match.phaseTimeRemaining;

    // 2. Advance Active Operations
    for (const op of this.operations) {
      if (op.status === 'IN_PROGRESS') {
        op.remainingSeconds -= 1;
        op.progressPercent = Math.min(100, Math.round(((op.totalSeconds - op.remainingSeconds) / op.totalSeconds) * 100));

        if (op.remainingSeconds <= 0) {
          op.status = 'COMPLETED';
          op.progressPercent = 100;
          result.completedOperations.push(op);

          // Apply completion results to country
          this.applyOperationCompletion(op);

          const compNotif: GameNotification = {
            id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
            timestamp: Date.now(),
            type: 'ACTION_COMPLETED',
            title: `Directive Completed: ${op.actionTitle}`,
            message: `${op.countryName} successfully concluded "${op.actionTitle}". National indicators updated.`,
            countryId: op.countryId,
            countryName: op.countryName,
            role: op.role,
            severity: 'SUCCESS',
          };
          this.addNotification(compNotif);
          result.notifications.push(compNotif);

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

    // 3. Action Points Periodic Regeneration (every 60 seconds)
    if (this.match.gameTimeSeconds % 60 === 0) {
      for (const team of this.teams) {
        if (team.actionPoints < team.maxActionPoints) {
          team.actionPoints += 1;
        }
      }
    }

    // 4. Authoritative Economic Simulation Tick (every 10 seconds)
    if (this.match.gameTimeSeconds - this.lastEconomicTick >= 10) {
      this.executeEconomicTick();
      this.lastEconomicTick = this.match.gameTimeSeconds;
      result.economicTickExecuted = true;
    }

    // 5. Check Phase Timer Expiration
    if (this.match.phaseTimeRemaining === 0) {
      const nextPhase = this.getNextPhase(this.match.phase);
      if (nextPhase && nextPhase !== this.match.phase) {
        this.setPhase(nextPhase, 'system', 'Automated Phase Controller');
        result.phaseChanged = true;
        result.newPhase = nextPhase;
      }
    }

    return result;
  }

  private applyOperationCompletion(op: ActiveOperationData): void {
    const team = this.getTeam(op.countryId);
    if (!team) return;

    if (op.actionId && !team.appliedActionIds.includes(op.actionId)) {
      team.appliedActionIds.push(op.actionId);
    }

    if (op.statEffects) {
      const effects = op.statEffects;
      if (effects.treasury) team.stats.treasury = Math.max(0, Math.min(2000, team.stats.treasury + effects.treasury));
      if (effects.gdp) team.stats.gdp = Math.max(100, Math.min(3000, team.stats.gdp + effects.gdp));
      if (effects.population) team.stats.population = Math.max(10, Math.min(500, team.stats.population + effects.population));
      if (effects.food) team.stats.food = Math.max(0, Math.min(100, team.stats.food + effects.food));
      if (effects.energy) team.stats.energy = Math.max(0, Math.min(100, team.stats.energy + effects.energy));
      if (effects.technology) team.stats.technology = Math.max(0, Math.min(100, team.stats.technology + effects.technology));
      if (effects.infrastructure) team.stats.infrastructure = Math.max(0, Math.min(100, team.stats.infrastructure + effects.infrastructure));
      if (effects.happiness) team.stats.happiness = Math.max(0, Math.min(100, team.stats.happiness + effects.happiness));
      if (effects.employment) team.stats.employment = Math.max(70, Math.min(99, team.stats.employment + effects.employment));
      if (effects.inflation) team.stats.inflation = Number(Math.max(0.5, Math.min(20, team.stats.inflation + effects.inflation)).toFixed(1));
    }
  }

  private executeEconomicTick(): void {
    for (const team of this.teams) {
      const stats = team.stats;

      // 1. Food Supply & Demand
      const foodDemand = Math.round(stats.population * 0.7);
      const foodProduction = Math.round((stats.food / 100) * stats.population * 0.95);
      const foodBalance = foodProduction - foodDemand;

      if (foodBalance < 0) {
        // Minor food deficit penalty
        stats.happiness = Math.max(10, stats.happiness - 1);
        stats.food = Math.max(5, stats.food - 0.5);
      } else if (foodBalance > 5) {
        // Food surplus bonus
        stats.happiness = Math.min(100, stats.happiness + 0.2);
        stats.food = Math.min(100, stats.food + 0.2);
      }

      // 2. Energy Grid & Industrial Capacity
      const energyDemand = Math.round(stats.gdp / 25 + stats.population * 0.35);
      const energyProduction = Math.round((stats.energy / 100) * (stats.gdp / 25 + stats.population * 0.4));
      const energyBalance = energyProduction - energyDemand;

      if (energyBalance < 0) {
        // Brownouts / power grid pressure
        stats.infrastructure = Math.max(10, stats.infrastructure - 0.5);
        stats.happiness = Math.max(10, stats.happiness - 0.5);
      }

      // 3. Sovereign Tax Revenues vs Public Expenditure
      const taxRate = team.taxRate || 20;
      const taxRevenue = (stats.gdp * (taxRate / 100) * (stats.employment / 100)) / 60; // ~$2-5B per 10s tick
      const publicExpenditure = stats.population * 0.02 + stats.infrastructure * 0.02; // ~$1-3B per tick
      const netFiscalCashflow = Number((taxRevenue - publicExpenditure).toFixed(1));

      stats.treasury = Math.max(0, Math.min(2000, Number((stats.treasury + netFiscalCashflow).toFixed(1))));

      // 4. Macroeconomic GDP Growth & Employment Target
      const isHealthy = stats.food >= 60 && stats.energy >= 60 && stats.infrastructure >= 60;
      if (isHealthy) {
        stats.gdp = Math.min(3000, stats.gdp + 1);
      }

      // Employment adjustment toward target
      const targetEmployment = Math.min(98, Math.max(75, 88 + Math.round(stats.gdp / 100 - stats.inflation * 1.5)));
      stats.employment = Math.round(stats.employment * 0.9 + targetEmployment * 0.1);

      // Clamps verification
      stats.happiness = Math.max(0, Math.min(100, Math.round(stats.happiness)));
      stats.food = Math.max(0, Math.min(100, Math.round(stats.food)));
      stats.energy = Math.max(0, Math.min(100, Math.round(stats.energy)));
      stats.infrastructure = Math.max(0, Math.min(100, Math.round(stats.infrastructure)));
      stats.technology = Math.max(0, Math.min(100, Math.round(stats.technology)));
    }
  }

  // ==========================================
  // CRISIS ASSIGNMENT & LIFECYCLE
  // ==========================================

  private assignNationalCrises(): void {
    const pool = [...GENERAL_CRISES_POOL];

    this.teams.forEach((team, index) => {
      const crisisDef = pool[index % pool.length];
      if (crisisDef) {
        team.activeCrisis = {
          ...crisisDef,
          crisisId: crisisDef.id,
          activePenalties: crisisDef.penalties,
          assignedAt: Date.now(),
          deadlineSeconds: 15 * 60, // 15 mins to mitigate
          isResolved: false,
          mitigationRate: 0,
        };

        this.addNotification({
          type: 'CRISIS_ALERT',
          title: `National Crisis Declared: ${crisisDef.title}`,
          message: `URGENT: ${team.name} has been struck by "${crisisDef.title}". Sovereign Cabinet must enact emergency responses!`,
          countryId: team.id,
          countryName: team.name,
          severity: 'CRITICAL',
        });
      }
    });

    this.logEvent({
      eventType: 'CRISIS_TRIGGERED',
      message: 'National Crises Escalation initiated! All sovereign cabinets must coordinate emergency mitigation.',
      severity: 'CRITICAL',
    });
  }

  private assignRegionalCrises(): void {
    this.teams.forEach((team) => {
      const zonalCrisis = ZONAL_CRISES_POOL.find((c) => c.zoneId === team.zoneId) || ZONAL_CRISES_POOL[0];
      if (zonalCrisis) {
        this.addNotification({
          type: 'CRISIS_ALERT',
          title: `Regional Crisis in ${team.zoneName}`,
          message: `Regional emergency "${zonalCrisis.title}" declared across your regional coalition.`,
          countryId: team.id,
          countryName: team.name,
          severity: 'WARNING',
        });
      }
    });

    this.logEvent({
      eventType: 'CRISIS_TRIGGERED',
      message: 'Regional Crises & Bilateral Trade launched. Cross-border aid and regional trade enabled.',
      severity: 'WARNING',
    });
  }

  private getNextPhase(currentPhase: GamePhase): GamePhase | null {
    switch (currentPhase) {
      case 'SETUP':
        return 'GENERAL_CRISIS';
      case 'GENERAL_CRISIS':
        return 'ZONAL_CRISIS';
      case 'ZONAL_CRISIS':
        return 'WORLD_THREAT';
      case 'WORLD_THREAT':
        return 'FINAL_SCORING';
      case 'FINAL_SCORING':
        return null;
    }
  }

  // ==========================================
  // FINAL EVALUATION & SCORING
  // ==========================================

  public calculateAndApplyFinalScores(): { breakdowns: ScoreBreakdown[]; awards: any } {
    const breakdowns = calculateTeamScores(this.teams);
    const awards = computeFinalAwards(this.teams, breakdowns);

    // Attach breakdown directly to each team
    for (const team of this.teams) {
      const bd = breakdowns.find((b) => b.teamId === team.id);
      if (bd) {
        team.scoreBreakdown = bd;
      }
    }

    this.logEvent({
      eventType: 'PHASE_CHANGED',
      message: `Tournament Final Evaluation complete! Champion Sovereign Nation: ${awards.bestNation.teamName} (Rank #1, Score: ${breakdowns[0]?.totalScore || 0}).`,
      severity: 'SUCCESS',
    });

    this.addNotification({
      type: 'WORLD_EVENT',
      title: 'Final Scores Certified',
      message: `The World Council has certified final rankings. #1: ${awards.bestNation.teamName} (${breakdowns[0]?.totalScore} pts).`,
      severity: 'SUCCESS',
    });

    return { breakdowns, awards };
  }

  // ==========================================
  // HELPERS
  // ==========================================

  private logEvent(event: Omit<ServerEventFeedItem, 'id' | 'timestamp'>): void {
    const item: ServerEventFeedItem = {
      id: `ev_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: Date.now(),
      ...event,
    };
    this.events.unshift(item);
    if (this.events.length > 200) {
      this.events = this.events.slice(0, 200);
    }
  }

  private logAudit(audit: Omit<ServerAuditLog, 'id' | 'timestamp'>): void {
    const item: ServerAuditLog = {
      id: `audit_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: Date.now(),
      ...audit,
    };
    this.auditLogs.unshift(item);
    if (this.auditLogs.length > 200) {
      this.auditLogs = this.auditLogs.slice(0, 200);
    }
  }

  private addNotification(notification: Omit<GameNotification, 'id' | 'timestamp'> & { id?: string; timestamp?: number }): void {
    const notif: GameNotification = {
      id: notification.id || `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: notification.timestamp || Date.now(),
      ...notification,
    };
    this.notifications.unshift(notif);
    if (this.notifications.length > 100) {
      this.notifications = this.notifications.slice(0, 100);
    }
  }
}
