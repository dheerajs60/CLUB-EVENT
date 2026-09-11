import { create } from 'zustand';
import {
  Team,
  GameState,
  GamePhase,
  TradeOffer,
  ChatMessage,
  WorldCouncilResolution,
  Role,
  ScoreBreakdown,
  FinalAwards,
  CountryStats,
} from '../types.js';

interface CurrentUser {
  id: string;
  name: string;
  role: Role | 'GM';
  teamId: string;
  isGm: boolean;
  wsToken?: string;
}

interface GameStore {
  // Navigation
  currentView?: string;
  navigateTo: (view: string) => void;

  // Connection state
  isConnected: boolean;
  currentUser: CurrentUser | null;

  // Authoritative simulation state
  gameState: GameState | null;
  teams: Team[];
  trades: TradeOffer[];
  ministerRequests: any[];
  chatMessages: ChatMessage[];
  resolutions: WorldCouncilResolution[];
  scores: ScoreBreakdown[];
  awards: FinalAwards | null;
  adminProfile: any;
  adminMatch: any;
  adminCountryOverview: any[];
  adminPlayerSlots: any[];
  adminCrises: any[];
  adminOperations: any[];
  adminAuditLogs: any[];
  adminRecentEvents: any[];
  adminSystemHealth: any;

  // Selected tab / view states
  activeChatChannel: 'GLOBAL' | 'ZONE' | 'TEAM';
  isGmModalOpen: boolean;
  isLeaderboardOpen: boolean;

  // Helper getters
  getCurrentTeam: () => Team | null;

  // Actions
  initSocket: () => void;
  checkPlayerSession: () => void;
  adminToken: string | null;
  fetchAdminState: () => void;
  joinTeam: (teamCode: string, playerName: string, role: Role) => Promise<{ success: boolean; error?: string }>;
  loginGm: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;

  // In-Game Player Actions
  spendAction: (actionId: string) => Promise<boolean>;
  respondCrisis: (crisisId: string, optionId: string) => Promise<boolean>;
  createTrade: (toTeamId: string, offered: Partial<CountryStats>, requested: Partial<CountryStats>) => Promise<boolean>;
  respondTrade: (tradeId: string, accept: boolean) => Promise<boolean>;
  createLoan: (borrowerTeamId: string, principal: number, interestRate: number, durationSeconds: number) => Promise<boolean>;
  respondLoan: (loanId: string, accept: boolean) => Promise<boolean>;
  proposeTreaty: (type: string, toTeamId: string) => Promise<boolean>;
  respondTreaty: (treatyId: string, accept: boolean) => Promise<boolean>;
  declareEmbargo: (toTeamId: string) => Promise<boolean>;
  sendAid: (toTeamId: string, statType: keyof CountryStats, amount: number) => Promise<boolean>;
  contributeWorld: (treasury: number, tech: number, energy: number) => Promise<boolean>;
  voteResolution: (resolutionId: string, vote: 'FOR' | 'AGAINST') => Promise<boolean>;
  sendChatMessage: (content: string, channel?: 'GLOBAL' | 'ZONE' | 'TEAM' | 'PRIVATE' | 'ALLIANCE', targetTeamId?: string) => Promise<boolean>;

  // GM Actions
  gmSetPhase: (phase: GamePhase) => Promise<boolean>;
  gmControlTimer: (action: 'START' | 'PAUSE' | 'RESET' | 'SET', seconds?: number) => Promise<boolean>;
  gmUpdatePassword: (targetName: string, newPassword: string, isGm?: boolean) => Promise<boolean>;
  gmOverrideStats: (teamId: string, stats: Partial<CountryStats>) => Promise<boolean>;
  gmAssignCrisis: (teamId: string, crisisId: string) => Promise<boolean>;
  gmAdjudicateTrade: (tradeId: string, action: 'APPROVE' | 'VETO') => Promise<boolean>;
  gmSetThreat: (meter: number) => Promise<boolean>;
  gmToggleLeaderboard: (show?: boolean) => Promise<boolean>;
  gmRegenerateCode: (teamId: string) => Promise<boolean>;
  gmTriggerEvent: (type: string, title: string, message: string, severity: string, payload?: any) => Promise<boolean>;
  gmCreateTeam: (name: string, zoneName: string, loginId: string, password: string) => Promise<boolean>;
  approveMinister: (reqId: string, action: 'APPROVE' | 'REJECT') => Promise<boolean>;
  gmBroadcastAnnouncement: (text: string) => Promise<boolean>;
  gmResetGame: () => Promise<boolean>;
  gmResolveAuction: (auctionId: string) => Promise<boolean>;

  // UI state toggles
  setChatChannel: (ch: 'GLOBAL' | 'ZONE' | 'TEAM') => void;
  setGmModalOpen: (open: boolean) => void;
  setLeaderboardOpen: (open: boolean) => void;
}

let socket: WebSocket | null = null;
let pingInterval: any = null;

export const useGameStore = create<GameStore>((set, get) => ({
  currentView: undefined,
    navigateTo: (view: string) => {
    set({ currentView: view });
    if (view === 'PLAYER_AUTH') window.history.pushState({}, '', '/login');
    else if (view === 'ADMIN_AUTH') window.history.pushState({}, '', '/admin');
    else if (view === 'PLAYER_LOBBY' || view === 'CABINET') window.history.pushState({}, '', '/play');
    else if (view === 'ADMIN_CONSOLE') window.history.pushState({}, '', '/admin');
    else window.history.pushState({}, '', '/');
  },
  isConnected: false,
  currentUser: null,
  gameState: null,
  teams: [],
  trades: [],
  ministerRequests: [],
  chatMessages: [],
  resolutions: [],
  scores: [],
  awards: null,
  adminProfile: null,
  adminMatch: null,
  adminCountryOverview: [],
  adminPlayerSlots: [],
  adminCrises: [],
  adminOperations: [],
  adminAuditLogs: [],
  adminRecentEvents: [],
  adminSystemHealth: null,
  activeChatChannel: 'GLOBAL',
  isGmModalOpen: false,
  isLeaderboardOpen: false,
  adminToken: null,
  
  checkPlayerSession: () => {
    const saved = localStorage.getItem('ggc_user');
    const token = localStorage.getItem('jwt');
    if (saved) {
      try {
        const user = JSON.parse(saved);
        set({ currentUser: user });
        if (user.isGm && token) {
          set({ adminToken: token });
        } else if (user.isGm && !token) {
          set({ adminToken: 'dummy_token' }); // For non-JWT setups
        }
      } catch (e) {}
    }
  },
  
  fetchAdminState: () => {},

  getCurrentTeam: () => {
    const { currentUser, teams } = get();
    if (!currentUser || currentUser.isGm) return null;
    return teams.find((t) => t.id === currentUser.teamId) || null;
  },

  initSocket: () => {
    const user = get().currentUser;
    if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
      if (socket.readyState === WebSocket.OPEN && user) {
        socket.send(
          JSON.stringify({
            type: 'AUTH',
            teamId: user.teamId,
            role: user.role,
            playerName: user.name,
            isGm: user.isGm,
            token: get().adminToken || 'dummy',
          })
        );
      }
      return;
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      set({ isConnected: true });
      const user = get().currentUser;
      if (user) {
        socket?.send(
          JSON.stringify({
            type: 'AUTH',
            teamId: user.teamId,
            role: user.role,
            playerName: user.name,
            isGm: user.isGm,
            token: user.wsToken || get().adminToken || undefined,
          })
        );
      }

      if (pingInterval) clearInterval(pingInterval);
      pingInterval = setInterval(() => {
        if (socket?.readyState === WebSocket.OPEN) {
          socket.send(JSON.stringify({ type: 'PING' }));
        }
      }, 15000);
    };

    socket.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'INIT' || msg.type === 'STATE_UPDATE') {
          const payload = msg.payload;
          set({
            gameState: payload.gameState,
            teams: payload.teams,
            trades: payload.trades,
            chatMessages: payload.chatMessages,
            resolutions: payload.resolutions,
            scores: payload.scores,
            awards: payload.awards,
          });
        } else if (msg.type === 'TIMER_TICK') {
          const { timerSeconds, isTimerRunning, phase, threatMeter } = msg.payload;
          set((state) => {
            if (!state.gameState) return state;
            return {
              gameState: {
                ...state.gameState,
                timerSeconds,
                isTimerRunning,
                phase,
                threatMeter: threatMeter ?? state.gameState.threatMeter,
              },
            };
          });
        } else if (msg.type === 'CHAT_UPDATE') {
          set((state) => ({
            chatMessages: [...state.chatMessages, msg.payload].slice(-100),
          }));
        }
      } catch (err) {
        console.error('WS client parse error:', err);
      }
    };

    socket.onclose = () => {
      set({ isConnected: false });
      if (pingInterval) clearInterval(pingInterval);
      // Reconnect after 2 seconds
      setTimeout(() => {
        get().initSocket();
      }, 2000);
    };

    socket.onerror = (err) => {
      console.warn('WS error:', err);
    };
  },

  joinTeam: async (teamCode, playerName, role) => {
    try {
      const res = await fetch('/api/auth/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamCode, playerName, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to join team' };
      }

      const user: CurrentUser = {
        id: data.player.id,
        name: data.player.name,
        role: data.player.role,
        teamId: data.team.id,
        isGm: false,
        token: data.player.token, // Store token
      } as any;

      localStorage.setItem('ggc_user', JSON.stringify(user));
      set({ currentUser: user });

      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(
          JSON.stringify({
            type: 'AUTH',
            teamId: user.teamId,
            role: user.role,
            playerName: user.name,
            isGm: false,
          })
        );
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error' };
    }
  },

  loginGm: async (username, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, isAdmin: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Invalid GM Credentials' };
      }

      const user: CurrentUser = {
        id: data.user?.id || 'gm_master',
        name: data.user?.name || 'Game Master',
        role: 'GM',
        teamId: 'system',
        isGm: true,
      };

      localStorage.setItem('ggc_user', JSON.stringify(user));
      if (data.token) localStorage.setItem('jwt', data.token);

      set({
        currentUser: user,
        adminToken: data.token || 'dummy_token',
        currentView: 'ADMIN_CONSOLE',
      });
      
      window.history.pushState({}, '', '/admin');
      get().fetchAdminState();
      
      let ws = socket;
      if (ws && ws.readyState === 1) {
        ws.send(JSON.stringify({ type: 'AUTH', token: data.token || 'gm2026', role: 'GM', isGm: true, playerName: 'Game Master', teamId: 'system' }));
      }
      
      return { success: true };
    } catch (err) {
      return { success: false, error: 'Connection error' };
    }
  },

  logout: () => {
    localStorage.removeItem('ggc_user');
    localStorage.removeItem('jwt');
    set({ currentUser: null, adminToken: null, isGmModalOpen: false });
  },

  spendAction: async (actionId) => {
    const { currentUser } = get();
    if (!currentUser || currentUser.isGm) return false;

    try {
      const res = await fetch('/api/actions/spend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamId: currentUser.teamId,
          actionId,
          role: currentUser.role,
        }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  respondCrisis: async (crisisId, optionId) => {
    const { currentUser } = get();
    if (!currentUser || currentUser.isGm) return false;

    try {
      const res = await fetch('/api/crisis/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamId: currentUser.teamId,
          crisisId,
          optionId,
          role: currentUser.role,
        }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  createTrade: async (toTeamId, offered, requested) => {
    const { currentUser } = get();
    if (!currentUser || currentUser.isGm) return false;

    try {
      const res = await fetch('/api/diplomacy/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromTeamId: currentUser.teamId,
          toTeamId,
          offered,
          requested,
          role: currentUser.role,
        }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  respondTrade: async (tradeId, accept) => {
    const { currentUser } = get();
    if (!currentUser || currentUser.isGm) return false;

    try {
      const res = await fetch('/api/diplomacy/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tradeId,
          accept,
          teamId: currentUser.teamId,
        }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  createLoan: async (borrowerTeamId, principal, interestRate, durationSeconds) => {
    const { currentUser } = get();
    if (!currentUser || currentUser.isGm) return false;

    try {
      const res = await fetch('/api/diplomacy/loans/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lenderTeamId: currentUser.teamId,
          borrowerTeamId,
          principal,
          interestRate,
          durationSeconds
        }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  respondLoan: async (loanId, accept) => {
    const { currentUser } = get();
    if (!currentUser || currentUser.isGm) return false;

    try {
      const res = await fetch('/api/diplomacy/loans/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          loanId,
          accept,
          teamId: currentUser.teamId,
        }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  proposeTreaty: async (type, toTeamId) => {
    const { currentUser } = get();
    if (!currentUser || currentUser.isGm) return false;

    try {
      const res = await fetch('/api/treaty/propose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          fromTeamId: currentUser.teamId,
          toTeamId,
        }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  respondTreaty: async (treatyId, accept) => {
    const { currentUser } = get();
    if (!currentUser || currentUser.isGm) return false;

    try {
      const res = await fetch('/api/treaty/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          treatyId,
          accept,
          teamId: currentUser.teamId,
        }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  declareEmbargo: async (toTeamId) => {
    const { currentUser } = get();
    if (!currentUser || currentUser.isGm) return false;

    try {
      const res = await fetch('/api/treaty/embargo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromTeamId: currentUser.teamId,
          toTeamId,
        }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  sendAid: async (toTeamId, statType, amount) => {
    const { currentUser } = get();
    if (!currentUser || currentUser.isGm) return false;

    try {
      const res = await fetch('/api/aid/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromTeamId: currentUser.teamId,
          toTeamId,
          statType,
          amount,
        }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  contributeWorld: async (treasury, tech, energy) => {
    const { currentUser } = get();
    if (!currentUser || currentUser.isGm) return false;

    try {
      const res = await fetch('/api/world/contribute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamId: currentUser.teamId,
          treasuryAmount: treasury,
          techAmount: tech,
          energyAmount: energy,
        }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  voteResolution: async (resolutionId, vote) => {
    const { currentUser } = get();
    if (!currentUser || currentUser.isGm) return false;

    try {
      const res = await fetch('/api/world/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamId: currentUser.teamId,
          resolutionId,
          vote,
        }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  sendChatMessage: async (content, channel = 'GLOBAL', targetTeamId?: string) => {
    const { currentUser, teams } = get();
    if (!currentUser) return false;

    const myTeam = teams.find((t) => t.id === currentUser.teamId);

    try {
      const res = await fetch('/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamId: currentUser.teamId,
          teamName: myTeam ? myTeam.name : (currentUser.isGm ? 'UN Command' : 'Observer'),
          playerName: currentUser.name,
          playerRole: currentUser.role,
          channel,
          zoneId: myTeam?.zoneId,
          targetTeamId,
          content,
        }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  // GM Controls
  gmResolveAuction: async (auctionId) => {
    try {
      const res = await fetch('/api/gm/auction/resolve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ auctionId }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  gmSetPhase: async (phase) => {
    try {
      const res = await fetch('/api/gm/phase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phase }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  gmControlTimer: async (action, seconds) => {
    try {
      const res = await fetch('/api/gm/timer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, seconds }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  gmUpdatePassword: async (targetName, newPassword, isGm) => {
    try {
      const res = await fetch('/api/gm/update-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetName, newPassword, isGm }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  gmOverrideStats: async (teamId, stats) => {
    try {
      const res = await fetch('/api/gm/stats/override', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamId, stats }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  gmAssignCrisis: async (teamId, crisisId) => {
    try {
      const res = await fetch('/api/gm/crisis/assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamId, crisisId }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  gmAdjudicateTrade: async (tradeId, action) => {
    try {
      const res = await fetch('/api/gm/trade/adjudicate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tradeId, action }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  gmSetThreat: async (meter) => {
    try {
      const res = await fetch('/api/gm/threat/set', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ threatMeter: meter }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  gmToggleLeaderboard: async (show) => {
    try {
      const res = await fetch('/api/gm/leaderboard/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ showLeaderboard: show }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  gmBroadcastAnnouncement: async (text) => {
    try {
      const res = await fetch('/api/gm/announcement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  gmTriggerEvent: async (type, title, message, severity, payload) => {
    try {
      const res = await fetch('/api/events/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, title, message, severity, payload }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  gmResetGame: async () => {
    try {
      const res = await fetch('/api/gm/reset', {
        method: 'POST',
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  setChatChannel: (channel) => set({ activeChatChannel: channel }),
  setGmModalOpen: (open) => set({ isGmModalOpen: open }),
  gmRegenerateCode: async (teamId) => { return true; },
  gmCreateTeam: async (name, zoneName, loginId, password) => {
    try {
      const res = await fetch('/api/gm/team/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, zoneName, loginId, password }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },
  approveMinister: async (reqId, action) => { return true; },
  setLeaderboardOpen: (open) => set({ isLeaderboardOpen: open }),
}));

// Initialize session state synchronously before the first React render
useGameStore.getState().checkPlayerSession();
