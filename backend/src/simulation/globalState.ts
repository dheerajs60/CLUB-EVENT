import { Team, TradeOffer, ChatMessage, WorldCouncilResolution, GameState, PHASE_DURATIONS, LoanOffer, GameNotification } from '../../../src/types.js';
import { INITIAL_RESOLUTIONS } from '../../../src/data/crises.js';

// Deep clone helper
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

export const state = {
  teams: [] as Team[],
  trades: [] as TradeOffer[],
  loans: [] as LoanOffer[],
  notifications: [] as GameNotification[],
  chatMessages: [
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
    } as ChatMessage
  ],
  resolutions: deepClone(INITIAL_RESOLUTIONS),
  gameState: {
    phase: 'SETUP',
    timerSeconds: PHASE_DURATIONS.SETUP,
    isTimerRunning: false,
    threatMeter: 75,
    globalFund: 0,
    showLeaderboard: true,
    announcement: 'Phase 0: Setup Phase active. Review national reserves and allocate initial development capital.',
    activeZonalCrises: {},
    resolutions: deepClone(INITIAL_RESOLUTIONS),
    treaties: [],
    lastTickTime: Date.now(),
    adminBank: 100000, // 100,000 $B
    auctions: [],
  } as GameState
};
