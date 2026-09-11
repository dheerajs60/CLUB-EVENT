export type Role = 
  | 'PRIME_MINISTER'
  | 'FINANCE_MINISTER'
  | 'HEALTH_ENVIRONMENT_MINISTER'
  | 'INFRASTRUCTURE_TRANSPORT_MINISTER'
  | 'UNASSIGNED'
  // Regional / Legacy aliases for backward compatibility
  | 'STATE_NORTH_MINISTER'
  | 'STATE_COAST_MINISTER'
  | 'STATE_HEARTLAND_MINISTER'
  | 'MINISTER_AGRI'
  | 'MINISTER_INDUSTRY'
  | 'MINISTER_TECH';

export const CANONICAL_ROLES: Role[] = [
  'PRIME_MINISTER',
  'FINANCE_MINISTER',
  'HEALTH_ENVIRONMENT_MINISTER',
  'INFRASTRUCTURE_TRANSPORT_MINISTER',
];

export const ROLE_LABELS: Record<Role, string> = {
  PRIME_MINISTER: 'Prime Minister',
  FINANCE_MINISTER: 'Finance Minister',
  HEALTH_ENVIRONMENT_MINISTER: 'Health & Environment Minister',
  INFRASTRUCTURE_TRANSPORT_MINISTER: 'Infrastructure & Transport Minister',
  UNASSIGNED: 'Cabinet Member (Unassigned)',
  // Backward compatibility
  STATE_NORTH_MINISTER: 'State North Minister',
  STATE_COAST_MINISTER: 'State Coast Minister',
  STATE_HEARTLAND_MINISTER: 'State Heartland Minister',
  MINISTER_AGRI: 'Finance Minister',
  MINISTER_INDUSTRY: 'Infrastructure & Transport Minister',
  MINISTER_TECH: 'Health & Environment Minister',
};

export const ROLE_SHORT_LABELS: Record<Role, string> = {
  PRIME_MINISTER: 'Prime Minister',
  FINANCE_MINISTER: 'Finance Minister',
  HEALTH_ENVIRONMENT_MINISTER: 'Health & Env',
  INFRASTRUCTURE_TRANSPORT_MINISTER: 'Infra & Transport',
  UNASSIGNED: 'Unassigned',
  // Backward compatibility
  STATE_NORTH_MINISTER: 'North Minister',
  STATE_COAST_MINISTER: 'Coast Minister',
  STATE_HEARTLAND_MINISTER: 'Heartland Minister',
  MINISTER_AGRI: 'Finance',
  MINISTER_INDUSTRY: 'Infra',
  MINISTER_TECH: 'Health',
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  PRIME_MINISTER: 'Supreme sovereign executive: macro-budget approval, international treaties, cabinet direction, and Global Council voting.',
  FINANCE_MINISTER: 'Manages national treasury reserves, GDP growth, taxation policies, international credit, and financial stability.',
  HEALTH_ENVIRONMENT_MINISTER: 'Oversees biological security, food supply resilience, healthcare readiness, clean water, and ecological sustainability.',
  INFRASTRUCTURE_TRANSPORT_MINISTER: 'Controls nationwide power grids, transport logistics, industrial manufacturing, digital networks, and physical resilience.',
  UNASSIGNED: 'Appointed member of national cabinet awaiting ministerial portfolio assignment by the Prime Minister.',
  // Backward compatibility
  STATE_NORTH_MINISTER: 'Oversees Northern agricultural territories, food grain supplies, water basins, and rural infrastructure.',
  STATE_COAST_MINISTER: 'Controls coastal deep-water ports, maritime logistics, industrial complexes, and national energy power grids.',
  STATE_HEARTLAND_MINISTER: 'Guides continental research institutions, digital technology networks, public health, and citizen welfare.',
  MINISTER_AGRI: 'Manages national treasury reserves, GDP growth, taxation policies, and financial stability.',
  MINISTER_INDUSTRY: 'Controls nationwide power grids, transport logistics, and industrial manufacturing.',
  MINISTER_TECH: 'Oversees biological security, healthcare readiness, and environmental sustainability.',
};

export type GamePhase = 
  | 'SETUP'
  | 'GENERAL_CRISIS'
  | 'ZONAL_CRISIS'
  | 'WORLD_THREAT'
  | 'FINAL_SCORING';

export const PHASE_NAMES: Record<GamePhase, string> = {
  SETUP: 'Sovereign Mobilization',
  GENERAL_CRISIS: 'National Crises Escalation',
  ZONAL_CRISIS: 'Regional Treaties & Bilateral Trade',
  WORLD_THREAT: 'Planetary Threat & Global Council',
  FINAL_SCORING: 'Summit Reckoning & Final Accords',
};

export const PHASE_DURATIONS: Record<GamePhase, number> = {
  SETUP: 30 * 60, // 30 mins
  GENERAL_CRISIS: 60 * 60, // 60 mins
  ZONAL_CRISIS: 45 * 60, // 45 mins
  WORLD_THREAT: 45 * 60, // 45 mins
  FINAL_SCORING: 0, // End of game
};

export interface PhysicalResource {
  stockpile: number;
  production: number; // per cycle
  consumption: number; // per cycle
  requiredReserve: number;
  imports: number;
  exports: number;
}

export interface CountryStats {
  treasury: number;      // $ Billions
  gdp: number;           // $ Billions
  population: number;    // Millions
  
  /** @deprecated Migrate to resources.food.stockpile */
  food: number;          // 0-100 index (Food Security)
  /** @deprecated Migrate to resources.energy.stockpile */
  energy: number;        // 0-100 index (Energy Grid)
  /** @deprecated Migrate to resources.technology.stockpile */
  technology: number;    // 0-100 index
  
  // --- Policy-Driven Happiness Metrics ---
  happiness: number;     // 0-100 index (Citizen Welfare)
  populationSatisfaction: number; // 0-100 base population mood before policy
  disposableIncome: number; // $ Billions

  // --- Demographics ---
  demographics: {
    urbanRatio: number; // 0-100 %
    ruralRatio: number; // 0-100 %
    wealthDistribution: {
        poor: number; // %
        middleClass: number; // %
        rich: number; // %
    };
  };

  // --- Taxation & Policies ---
  taxRate: number;       // Average aggregate tax rate %
  incomeTax: number;     // %
  corporateTax: number;  // %
  welfareSubsidy: number; // $ Billions (government spending)

  // --- Traditional Economic Metrics ---
  employment: number;    // 0-100 percentage
  inflation: number;     // percentage rate
  infrastructure: number;// 0-100 index
  
  // The Physical Live Economy
  resources: Record<string, PhysicalResource>;
}

export const STAT_LABELS: Partial<Record<keyof CountryStats, string>> = {
  treasury: 'Treasury ($B)',
  gdp: 'GDP ($B)',
  population: 'Population (M)',
  food: 'Food Security',
  energy: 'Energy Grid',
  technology: 'Technology Index',
  infrastructure: 'Infrastructure',
  happiness: 'Citizen Happiness',
  employment: 'Employment Rate',
  inflation: 'Inflation Rate',
  foodSecurity: 'Food Security',
  energyGrid: 'Energy Grid',
  taxRate: 'Tax Rate (%)',
};

export const STAT_UNITS: Record<keyof CountryStats, string> = {
  treasury: '$B',
  gdp: '$B',
  population: 'M',
  food: '/100',
  energy: '/100',
  technology: '/100',
  infrastructure: '/100',
  happiness: '/100',
  employment: '%',
  inflation: '%',
  foodSecurity: '/100',
  energyGrid: '/100',
  taxRate: '%',
};

export interface Player {
  id: string;
  name: string;
  role: Role;
  teamId: string;
  isOnline: boolean;
  joinedAt: number;
}

export interface MinisterRequest {
  id: string;
  teamId: string;
  teamCode: string;
  teamName: string;
  playerName: string;
  role: Role; // MINISTER_AGRI | MINISTER_INDUSTRY | MINISTER_TECH
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  requestedAt: number;
  reviewedAt?: number;
}

export interface DevelopmentAction {
  id: string;
  title: string;
  role: Role | 'ANY';
  costTreasury: number;
  costAp: number;
  durationSeconds: number;
  cooldownSeconds?: number;
  requiresPmApproval?: boolean;
  category?: ActionCategory;
  
  // Dynamic Tech Tree properties
  executionLabel?: string; // e.g., 'Authorize & Construct', 'Enact Policy', 'Launch Program'
  prerequisites?: {
      minDevLevel?: number;
      requiredActionIds?: string[];
      requiredResources?: Partial<Record<string, number>>;
      requireActiveCrisisId?: string; // For emergency directives
  };

  // Policy Impact
  taxImpact?: Partial<CountryStats>;
  happinessImpact?: number;
  resourceCost?: Partial<Record<string, number>>; // e.g. { Steel: 500 }
  statEffects?: Partial<CountryStats>;
  productionEffects?: Partial<Record<string, number>>; // e.g. { energy: 100 } (adds to base tick production)
  consumptionEffects?: Partial<Record<string, number>>; // e.g. { coal: 50, iron: 50 } (subtracts from stockpile per tick)
  
  
  description: string;
}

export type ActionCategory = 'Agriculture' | 'Industry' | 'Energy' | 'Infrastructure' | 'Health' | 'Technology' | 'Transport' | 'Resources' | 'Housing' | 'Governance' | 'Special' | 'Policy' | 'Market' | 'Crisis' | 'Diplomacy' | 'Opportunity';

export interface ActionCost {
  treasury?: number;
  ap?: number;
  resources?: Partial<Record<string, number>>; // e.g. { Steel: 500, Energy: 1000 }
}

export interface ActionEffect {
  stats?: Partial<CountryStats>;
  resources?: Partial<Record<string, number>>; // Immediate stock addition/removal
  production?: Partial<Record<string, number>>; // Modifies tick production
  consumption?: Partial<Record<string, number>>; // Modifies tick consumption
}

export interface OperationalAction {
  id: string;
  title: string;
  category: ActionCategory;
  role: Role | 'ANY';
  cost: ActionCost;
  effect: ActionEffect;
  cooldownSeconds: number;
  description: string;
  // Dynamic message to show in the UI about the *expected* impact (since effects can be complex)
  expectedImpactString?: string;
}

export interface CrisisResponseOption {
  id: string;
  title: string;
  description: string;
  costTreasury: number;
  costStat?: Partial<CountryStats>;
  costResource?: Partial<Record<string, number>>; // e.g. { Cement: 1000 }
  recovery: Partial<CountryStats>;
  mitigationRate: number; // 0 to 100%
}

export interface CrisisDefinition {
  id: string;
  title: string;
  category: 'General' | 'Zonal' | 'World';
  relevantRole: Role;
  briefing: string;
  description?: string;
  zoneId?: string;
  
  // Physical & Stat Penalties
  penalties: Partial<CountryStats>;
  resourcePenalties?: Partial<Record<string, number>>; // Immediate physical loss
  resourceConsumptionModifiers?: Partial<Record<string, number>>; // Ongoing drain
  
  responseOptions: CrisisResponseOption[];
}

export interface PendingDecision {
  id: string;
  actionId: string;
  proposingRole: Role;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  requestedAt: number;
}

export interface AssignedCrisis {
  crisisId: string;
  title: string;
  briefing: string;
  description?: string;
  deadlineSeconds?: number;
  relevantRole: Role;
  category: 'General' | 'Zonal' | 'World';
  assignedAt: number;
  resolvedAt?: number;
  isResolved: boolean;
  chosenResponseId?: string;
  penalties: Partial<CountryStats>;
  activePenalties: Partial<CountryStats>;
  resourceConsumptionModifiers?: Partial<Record<string, number>>; // Ongoing drain
  mitigationRate: number;
}

export interface TradeOffer {
  id: string;
  fromTeamId: string;
  fromTeamName: string;
  toTeamId: string;
  toTeamName: string;
  giverRole: Role;
  offered: {
    treasury?: number;
    food?: number;
    energy?: number;
    water?: number;
    materials?: number;
    medicine?: number;
    technology?: number;
  };
  requested: {
    treasury?: number;
    food?: number;
    energy?: number;
    water?: number;
    materials?: number;
    medicine?: number;
    technology?: number;
  };
  isSupplyContract?: boolean; // If true, amounts are per-tick rather than lump sum
  durationSeconds?: number;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'CANCELLED' | 'VETOED' | 'EXPIRED';
  createdAt: number;
  resolvedAt?: number;
}

export interface LoanOffer {
  id: string;
  lenderTeamId: string;
  lenderTeamName: string;
  borrowerTeamId: string;
  borrowerTeamName: string;
  principal: number;
  interestRate: number; // e.g. 8 for 8%
  durationSeconds: number;
  status: 'PENDING' | 'ACTIVE' | 'PAID' | 'DEFAULTED' | 'REJECTED';
  createdAt: number;
  expiresAt?: number;
}

export type TreatyType = 'ALLIANCE' | 'NON_AGGRESSION' | 'EMBARGO';

export interface Treaty {
  id: string;
  type: TreatyType;
  fromTeamId: string;
  fromTeamName: string;
  toTeamId: string;
  toTeamName: string;
  status: 'PENDING' | 'ACTIVE' | 'REJECTED' | 'CANCELLED';
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  teamId: string;
  teamName: string;
  playerName: string;
  playerRole: Role | 'GM';
  channel: 'GLOBAL' | 'ZONE' | 'TEAM' | 'PRIVATE' | 'ALLIANCE';
  zoneId?: string;
  targetTeamId?: string;
  content: string;
  timestamp: number;
  isAnnouncement?: boolean;
}

export interface WorldCouncilResolution {
  id: string;
  title: string;
  description: string;
  requiredGlobalFund: number;
  requiredTechContribution?: number;
  threatReduction: number; // Threat reduction in %
  bonusStatAll: Partial<CountryStats>;
  votesFor: string[]; // array of teamIds
  votesAgainst: string[];
  status: 'PROPOSED' | 'PASSED' | 'REJECTED';
}

export interface GameNotification {
  id: string;
  type: 'CRISIS_ALERT' | 'TRADE_PROPOSAL' | 'TREATY_SIGNED' | 'GLOBAL_EVENT' | 'MARKET_CRASH' | 'AUCTION_START' | 'SYSTEM_ANNOUNCEMENT' | 'ACTION_COMPLETED' | 'ACTION_STARTED' | 'WORLD_EVENT' | 'PHASE_CHANGE';
  title: string;
  message: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL' | 'SUCCESS';
  countryId?: string; // If omitted, it's a global notification
  timestamp: number;
}

// --- 10 POPULATION NEEDS & AMENITIES ---
export type NeedType =
  | 'Food'
  | 'Water'
  | 'Housing'
  | 'Healthcare'
  | 'Education'
  | 'Energy'
  | 'Transport'
  | 'Connectivity'
  | 'Recreation'
  | 'Safety';

export const ALL_NEEDS: NeedType[] = [
  'Food',
  'Water',
  'Housing',
  'Healthcare',
  'Education',
  'Energy',
  'Transport',
  'Connectivity',
  'Recreation',
  'Safety',
];

export interface NeedState {
  need: NeedType;
  label: string;
  demand: number;
  supply: number;
  fulfillment: number; // 0 to 100%
  shortage: number;
  unit: string;
}

// --- 7 ECONOMIC PRODUCTION SECTORS ---
export type StateSector =
  | 'agriculture'
  | 'energy'
  | 'industry'
  | 'healthcare'
  | 'technology'
  | 'construction'
  | 'services';

export const ALL_SECTORS: StateSector[] = [
  'agriculture',
  'energy',
  'industry',
  'healthcare',
  'technology',
  'construction',
  'services',
];

export interface SectorState {
  sector: StateSector;
  name: string;
  baseCapacity: number;
  workforceEfficiency: number; // 0.5 - 2.0
  effectiveProduction: number;
  allocatedBudget: number; // $B
  employmentShare: number; // %
}

// --- 6 STRATEGIC COMMODITIES & RESOURCES ---
export type ResourceType = string;

export interface ResourceDefinition {
  id: ResourceType;
  name: string;
  category: string;
  unit: string;
  basePrice: number;
  volatility: number;      // e.g. 0.05 for 5% max change per tick
  perishability: number;   // e.g. 0.01 for 1% decay per tick
  productionRequirements: Record<ResourceType, number>; // Mapping of input resource -> amount needed per unit produced
  strategicImportance?: number;
}

export interface ResourceState {
  type: ResourceType;
  name: string;
  stockpile: number;
  productionRate: number; // units per tick
  demandRate: number;
  consumptionRate: number;
  shortage: number;
  marketPrice: number; // $B or $M per unit
  unit: string;
}

// --- DEVELOPMENT LEVELS (1 to 6) ---
export type DevelopmentLevel = 1 | 2 | 3 | 4 | 5 | 6;

export const DEVELOPMENT_LEVEL_LABELS: Record<DevelopmentLevel, string> = {
  1: 'Level 1: Foundation',
  2: 'Level 2: Developing',
  3: 'Level 3: Industrial',
  4: 'Level 4: Advanced',
  5: 'Level 5: Major Power',
  6: 'Level 6: Global Leader',
};

// --- STATE-LEVEL PROJECTS ---
export interface StateProject {
  id: string;
  name: string;
  description: string;
  costTreasury: number;
  costAp: number;
  durationSeconds: number;
  remainingSeconds: number;
  status: 'IN_PROGRESS' | 'COMPLETED';
  boostNeed?: NeedType;
  boostSector?: StateSector;
  boostResource?: ResourceType;
  statEffects?: Partial<CountryStats>;
  requiredDevLevel?: number;
}

// --- SOVEREIGN PROVINCE / STATE DATA MODEL ---
export interface StateData {
  id: string;
  countryId: string;
  name: string;
  code: string;
  ministerRole: Role; // FINANCE_MINISTER | INFRASTRUCTURE_TRANSPORT_MINISTER | HEALTH_ENVIRONMENT_MINISTER
  ministerName?: string;
  population: number; // Millions
  producerPopulation: number; // Millions (active workforce ~30% initially)
  consumerPopulation: number; // Millions (dependents/consumers ~70% initially)
  births: number;
  deaths: number;
  immigration: number;
  emigration: number;
  employment: number; // 0-100%
  unemployment: number; // 0-100%
  gdp: number; // $B
  developmentLevel: DevelopmentLevel;
  developmentScore: number; // 0-100
  happiness: number; // 0-100
  infrastructure: number; // 0-100
  technology: number; // 0-100
  energyReliability: number; // 0-100
  treasuryBudgetShare: number; // % of national treasury allocation
  needs: Record<NeedType, NeedState>;
  amenities: {
    healthcare: number;
    education: number;
    housing: number;
    water: number;
    sanitation: number;
    electricity: number;
    transport: number;
    safety: number;
    recreation: number;
  };
  sectors: Record<StateSector, SectorState>;
  resources: Record<ResourceType, ResourceState>;
  projects: StateProject[];
  crisisEffects?: Partial<CountryStats>;
}

export interface TaxPolicy {
  incomeTax: number; // e.g. 20%
  corporateTax: number; // e.g. 18%
  salesTax: number; // e.g. 12%
  tradeDuty: number; // e.g. 5%
}

export interface NationalBudgetDistribution {
  healthcare: number; // % of national expenditures
  education: number;
  infrastructure: number;
  defence: number;
  research: number;
  stateSubsidies: number;
}

export interface ActiveProject {
  id: string;
  actionId: string; // Refers to DevelopmentAction
  startTimer: number; // The GameState timerSeconds when it started
  durationSeconds: number;
  remainingSeconds: number;
}

export interface Team {
  id: string;
  name: string;
  code: string;
  emblem?: string;
  creatorPlayerId?: string;
  isReady?: boolean;
  zoneId: string;
  zoneName: string;
  stats: CountryStats;
  initialStats: CountryStats;
  states: StateData[]; // EXACTLY 3 PROVINCES / STATES
  developmentLevel: DevelopmentLevel;
  developmentScore: number;
  taxPolicy: TaxPolicy;
  budgetDistribution: NationalBudgetDistribution;
  resources: Record<ResourceType, ResourceState>;
  actionPoints: number;
  maxActionPoints: number;
  players: Partial<Record<Role, Player | null>> & Record<string, Player | null | undefined>;
  unassignedMembers?: Player[];
  pendingRequests?: PendingDecision[];
  activeCrisis: AssignedCrisis | null;
  resolvedCrises: string[];
  
  // Tech Tree & Development Tracking
  completedActionIds: string[];
  appliedActionIds: string[];
  constructionYards: number; // Defaults to 3
  
  activeProjects: ActiveProject[];
  activePolicies: string[];
  taxRate: number; // Composite tax rate
  globalFundContribution: number;
  aidGiven: number;
  aidReceived: number;
  successfulTradesCount: number;
  crisisMitigatedCount: number;
  scoreBreakdown?: ScoreBreakdown;
  createdAt?: number;
}

export interface PlayerAccount {
  id: string;
  name: string;
  emailOrUsername: string;
  teamId: string;
  teamName: string;
  teamCode: string;
  role: Role;
  roleLabel: string;
  isReady: boolean;
  isFounder?: boolean;
  token: string;
  registeredAt: number;
  lastLoginAt: number;
}

export interface LobbyCabinetMember {
  role: Role;
  roleLabel: string;
  roleShortLabel: string;
  roleDescription: string;
  isOccupied: boolean;
  playerId?: string | null;
  playerName: string | null;
  isCurrentPlayer: boolean;
  isOnline: boolean;
  isReady: boolean;
}

export interface GameState {
  matchId?: string;
  matchName?: string;
  matchStatus?: MatchStatus;
  phase: GamePhase;
  gameClockSeconds?: number;
  timerSeconds: number;
  isTimerRunning: boolean;
  threatMeter: number; // 0 - 100%
  globalFund: number; // $B
  showLeaderboard: boolean;
  announcement: string | null;
  activeZonalCrises: Record<string, AssignedCrisis | null>; // zoneId -> crisis
  resolutions: WorldCouncilResolution[];
  treaties: Treaty[];
  lastTickTime: number;
  adminBank: number; // Treasury left in World Bank
  auctions: AuctionItem[];
}

export interface AuctionItem {
  id: string;
  title: string;
  description: string;
  category: string;
  startingBid: number; // Treasury
  highestBid: number;
  highestBidderId?: string;
  highestBidderName?: string;
  endsAt: number; // timestamp
  isResolved: boolean;
  rewardStats: Partial<CountryStats>;
  rewardResources: Partial<Record<ResourceType, number>>;
  creatorTeamId?: string; // If undefined, belongs to the World Bank (Admin)
}

export interface GameNotification {
  id: string;
  timestamp: number;
  type: 
    | 'ACTION_STARTED' 
    | 'ACTION_COMPLETED' 
    | 'ACTION_FAILED' 
    | 'RESOURCE_CHANGE' 
    | 'TEAMMATE_ACTION' 
    | 'PHASE_CHANGE' 
    | 'CRISIS_ALERT' 
    | 'CRISIS_RESOLVED' 
    | 'TRADE_UPDATE' 
    | 'WORLD_EVENT'
    | 'SYSTEM_ANNOUNCEMENT';
  title: string;
  message: string;
  countryId?: string;
  countryName?: string;
  role?: Role;
  read?: boolean;
  severity?: 'INFO' | 'SUCCESS' | 'WARNING' | 'CRITICAL';
}

export interface ScoreBreakdown {
  teamId: string;
  teamName: string;
  totalScore: number;
  rank: number;
  gdpScore: number;           // 20%
  crisisScore: number;        // 20%
  happinessScore: number;     // 15%
  infrastructureScore: number;// 10%
  economicStabilityScore: number; // 10%
  diplomacyScore: number;     // 10%
  zonalCooperationScore: number; // 5%
  globalCooperationScore: number;// 10%
  breakdown?: ScoreBreakdown;
}

export interface FinalAwards {
  bestNation: { teamId: string; teamName: string; reason: string };
  economicPowerhouse: { teamId: string; teamName: string; reason: string };
  peoplesGovernment: { teamId: string; teamName: string; reason: string };
  bestDiplomat: { teamId: string; teamName: string; reason: string };
  globalHero: { teamId: string; teamName: string; reason: string };
  bestPrimeMinister: { teamId: string; teamName: string; pmName: string; reason: string };
}

// --- ChainQuest Admin Command Center Types ---

export type MatchStatus = 
  | 'NOT_INITIALIZED'
  | 'LOBBY_WAITING'
  | 'LOBBY_READY'
  | 'RUNNING'
  | 'PAUSED'
  | 'CRISIS_PHASE'
  | 'GLOBAL_THREAT'
  | 'FINISHED';

export type SimulationStatus = 'RUNNING' | 'PAUSED' | 'IDLE' | 'STOPPED';

export interface AdminMatchState {
  id: string;
  name: string;
  status: MatchStatus;
  phase: GamePhase;
  gameTimeSeconds: number;
  phaseTimeRemaining: number;
  isTimerRunning: boolean;
  simulationStatus: SimulationStatus;
  threatMeter: number;
  globalFund: number;
  showLeaderboard: boolean;
  announcement: string | null;
  createdAt: number;
  startedAt: number | null;
  endedAt: number | null;
  lastTickTime: number;
  totalOccupiedSlots?: number;
  totalReadyCountries?: number;
  activeOperationsCount?: number;
  activeCrisesCount?: number;
  pendingTradesCount?: number;
  activeZoneCrises?: Record<string, AssignedCrisis | null>;
  speedMultiplier?: number; // 1 | 2 | 5 | 10 | 20 | 60
  totalWorldPopulation?: number; // 1,000,000,000
  totalCountriesCount?: number;
}

export interface PlayerSlotOverview {
  slotId: string;
  countryId: string;
  countryName: string;
  countryCode: string;
  role: Role;
  roleLabel: string;
  roleShortLabel: string;
  playerName: string | null;
  isOccupied: boolean;
  isOnline: boolean;
  isReady: boolean;
  lastActivity: number;
  socketId?: string | null;
  connectionStatus?: 'ONLINE' | 'OFFLINE' | 'IDLE';
  pingMs?: number;
  joinedAt?: number;
}

export interface CountryOverviewData {
  id: string;
  name: string;
  code: string;
  emblem: string;
  zoneId: string;
  zoneName: string;
  stats: CountryStats;
  actionPoints: number;
  maxActionPoints: number;
  isReady: boolean;
  occupiedSlots: number;
  occupiedSlotsCount?: number;
  totalSlots: number;
  onlinePlayers: number;
  pmStatus: { isOccupied: boolean; name: string | null; isOnline: boolean; isReady: boolean };
  northMinisterStatus: { isOccupied: boolean; name: string | null; isOnline: boolean; isReady: boolean };
  coastMinisterStatus: { isOccupied: boolean; name: string | null; isOnline: boolean; isReady: boolean };
  heartlandMinisterStatus: { isOccupied: boolean; name: string | null; isOnline: boolean; isReady: boolean };
  hasActiveCrisis: boolean;
  activeCrisisTitle?: string;
  activeCrisisSeverity?: 'LOW' | 'MEDIUM' | 'CRITICAL' | 'CATASTROPHIC';
  totalScore: number;
  rank: number;
  appliedDirectivesCount: number;
  successfulTradesCount: number;
}

export interface ActiveOperationData {
  id: string;
  countryId: string;
  countryName: string;
  playerId: string;
  playerName: string;
  role: Role;
  actionId?: string;
  actionTitle: string;
  costTreasury?: number;
  costAp?: number;
  statEffects?: Partial<CountryStats>;
  category: 'Resource' | 'Industry' | 'Tech' | 'Diplomacy' | 'CrisisCounter';
  progressPercent: number;
  totalSeconds: number;
  remainingSeconds: number;
  startedAt: number;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
}

export interface ActiveCrisisIncident {
  id: string;
  type: 'NATIONAL' | 'REGIONAL' | 'GLOBAL';
  title: string;
  targetId: string;
  targetName: string;
  countryId?: string;
  countryName?: string;
  category?: string;
  briefing?: string;
  severity: 'LOW' | 'MEDIUM' | 'CRITICAL' | 'CATASTROPHIC';
  remainingSeconds: number;
  totalDurationSeconds: number;
  isResolved: boolean;
  mitigationRate: number;
  assignedAt: number;
  penalties: Partial<CountryStats>;
}

export interface ServerEventFeedItem {
  id: string;
  timestamp: number;
  eventType: 
    | 'PLAYER_JOINED'
    | 'PLAYER_DISCONNECTED'
    | 'ROLE_ASSIGNED'
    | 'NATION_FOUNDED'
    | 'CABINET_MEMBER_JOINED'
    | 'MINISTER_APPOINTED'
    | 'CABINET_MEMBER_REMOVED'
    | 'GAME_INITIALIZED'
    | 'GAME_STARTED'
    | 'GAME_PAUSED'
    | 'GAME_RESUMED'
    | 'GAME_ENDED'
    | 'MATCH_RESET'
    | 'PHASE_CHANGED'
    | 'CRISIS_TRIGGERED'
    | 'CRISIS_RESOLVED'
    | 'CRISIS_SEVERITY_CHANGED'
    | 'OPERATION_STARTED'
    | 'OPERATION_COMPLETED'
    | 'TRADE_PROPOSED'
    | 'TRADE_ACCEPTED'
    | 'TRADE_VETOED'
    | 'DIRECTIVE_DEPLOYED'
    | 'GLOBAL_FUND_CONTRIBUTED'
    | 'RESOLUTION_PASSED'
    | 'TOURNAMENT_STARTED'
    | 'SYSTEM_RESET'
    | 'TIME_WARP'
    | 'POLICY_ENACTED'
    | 'ADMIN_ACTION';
  message: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL' | 'SUCCESS';
  countryId?: string;
  countryName?: string;
}

export interface AdminAuditRecord {
  id: string;
  timestamp: number;
  adminId: string;
  adminName: string;
  action: string;
  target: string;
  targetId?: string;
  result: 'SUCCESS' | 'DENIED' | 'FAILED';
  outcome?: 'SUCCESS' | 'DENIED' | 'FAILED';
  details: string;
  ipAddress: string;
}

export type AdminAuditLog = AdminAuditRecord;
export type ServerAuditLog = AdminAuditRecord;

export interface SystemHealthReport {
  apiStatus: 'OK' | 'DEGRADED' | 'DOWN';
  apiLatencyMs: number;
  dbStatus: 'CONNECTED' | 'DISCONNECTED';
  databaseStatus?: 'CONNECTED' | 'DISCONNECTED';
  dbPersistenceType: string;
  socketStatus: 'CONNECTED' | 'DISCONNECTED';
  connectedSockets: number;
  simulationStatus: SimulationStatus;
  tickRateMs: number;
  tickRateHz?: number;
  lastTickTimestamp: number;
  lastSimulationTickAgoSeconds: number;
  lastError: string | null;
  status?: 'OPTIMAL' | 'DEGRADED' | 'DOWN';
  activeRooms?: number;
  memoryUsageMB?: number;
  memoryHeapTotalMB?: number;
  uptimeSeconds?: number;
}

export interface NationsSummary {
  totalNations: number;
  maxNations?: number | null;
  completedNations: number;
  incompleteNations: number;
  totalOccupiedSeats: number;
  totalSlots: number;
  totalReadyPlayers: number;
  totalOnlinePlayers: number;
  canStartMatch: boolean;
  isLocked: boolean;
}

