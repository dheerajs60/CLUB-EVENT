import React, { useState, Component, ErrorInfo, ReactNode } from 'react';
import { useGameStore } from '../../store/gameStore.js';
import { 
  ROLE_LABELS, 
  ROLE_SHORT_LABELS, 
  Role, 
  CountryStats,
  STAT_LABELS,
  STAT_UNITS,
  PHASE_NAMES
} from '../../types.js';
import { DEVELOPMENT_CATALOG } from '../../../shared/developmentCatalog.js';
import { OPERATIONAL_ACTIONS, OperationalAction } from '../../../shared/operationalActions.js';
import { POLICIES } from '../../../shared/policies.js';
import { GENERAL_CRISES_POOL, ZONAL_CRISES_POOL, WORLD_THREAT_CRISIS } from '../../data/crises.js';
import { 
  Crown, 
  Wheat, 
  Factory, 
  Stethoscope, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Send, 
  Vote, 
  Copy,
  Check,
  UserPlus,
  UserMinus,
  Briefcase,
  Leaf,
  Truck,
  AlertTriangle,
  ArrowLeftRight,
  Building2,
  Coins,
  Globe2,
  Radio,
  Gavel,
  Users
} from 'lucide-react';
import { ChatWidget } from '../common/ChatWidget.js';
import { AuctionParticipationTab } from '../common/AuctionParticipationTab.js';
import {
  GameIconTreasury,
  GameIconGdp,
  GameIconActionPoints,
  GameIconHappiness,
  GameIconFood,
  GameIconEnergy,
  GameIconTechnology,
  GameIconInfrastructure,
} from '../icons/GameIcons.js';
import { BuildingConstructionQueue } from '../common/BuildingConstructionQueue.js';
import { ActionCardBuildingIndicator, ActionCardButton } from '../common/ActionCardBuildingIndicator.js';
import { GameLoadingSpinner } from '../common/GameLoadingSpinner.js';

export const PmConsoleView: React.FC = () => {
  const { 
    currentUser, 
    getCurrentTeam, 
    gameState, 
    ministerRequests, 
    approveMinister,
    spendAction,
    respondCrisis,
    trades,
    createTrade,
    respondTrade,
    proposeTreaty,
    respondTreaty,
    declareEmbargo,
    sendAid,
    contributeWorld,
    voteResolution,
    chatMessages,
    sendChatMessage,
    teams,
    assignMinisterRole,
    removeCabinetMember
  } = useGameStore();

  const currentTeam = getCurrentTeam();
  const [copiedCode, setCopiedCode] = useState(false);
  const [assigningMemberId, setAssigningMemberId] = useState<string | null>(null);
  const [cabinetActionError, setCabinetActionError] = useState<string | null>(null);

  // Active PM sub-tab
  const [activePmSection, setActivePmSection] = useState<'OVERVIEW' | 'GOVERNMENT' | 'DEVELOPMENT' | 'DIPLOMACY' | 'CABINET' | 'CRISIS' | 'COUNCIL' | 'AUCTIONS' | 'COMMS'>('AUCTIONS');
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const categories = ['ALL', 'Agriculture', 'Industry', 'Energy', 'Infrastructure', 'Health', 'Technology', 'Transport', 'Resources', 'Governance', 'Diplomacy', 'Special'];

  // Taxation Form State
  const [taxForm, setTaxForm] = useState({
      incomeTax: currentTeam?.stats.incomeTax || 15,
      corporateTax: currentTeam?.stats.corporateTax || 15,
      welfareSubsidy: currentTeam?.stats.welfareSubsidy || 0
  });
  const [isTaxSubmitting, setIsTaxSubmitting] = useState(false);
  const [isOpSubmitting, setIsOpSubmitting] = useState(false);
  const [isPolicySubmitting, setIsPolicySubmitting] = useState(false);

  // Trade form state
  const [tradeToTeamId, setTradeToTeamId] = useState('');
  const [offeredTreasury, setOfferedTreasury] = useState(10);
  const [requestedEnergy, setRequestedEnergy] = useState(15);
  const [tradeSuccessMsg, setTradeSuccessMsg] = useState('');

  // Treaty form state
  const [treatyType, setTreatyType] = useState('ALLIANCE');
  const [treatyToTeamId, setTreatyToTeamId] = useState('');
  const [treatySuccessMsg, setTreatySuccessMsg] = useState('');

  // Aid form state
  const [aidToTeamId, setAidToTeamId] = useState('');
  const [aidStatType, setAidStatType] = useState<keyof CountryStats>('treasury');
  const [aidAmount, setAidAmount] = useState(10);

  // Global Council Contribution
  const [contribTreasury, setContribTreasury] = useState(15);

  // Chat message input
  const [chatInput, setChatInput] = useState('');
  const [chatChannel, setChatChannel] = useState<'TEAM' | 'GLOBAL'>('TEAM');
  const [isSupplyContract, setIsSupplyContract] = useState(false);

  if (!currentTeam) {
    return (
      <div className="p-8 text-center text-[#8b93a6] font-serif-heading">
        Establishing Sovereign Connection...
      </div>
    );
  }

  // Pending minister requests for THIS team
  const pendingRequests = ministerRequests.filter(
    (r) => r.teamId === currentTeam.id && r.status === 'PENDING'
  );

  const otherTeams = teams.filter((t) => t.id !== currentTeam.id);
  const pendingIncomingTrades = trades.filter(
    (t) => t.toTeamId === currentTeam.id && t.status === 'PENDING'
  );

  const pendingIncomingTreaties = gameState?.treaties.filter(
    (t) => t.toTeamId === currentTeam.id && t.status === 'PENDING'
  ) || [];

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    await sendChatMessage(chatInput.trim(), chatChannel);
    setChatInput('');
  };

  const handleCreateTrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tradeToTeamId) return;
    const ok = await createTrade(
      tradeToTeamId,
      { treasury: offeredTreasury },
      { energy: requestedEnergy },
      isSupplyContract,
      600 // 10 minute default duration for supply contracts
    );
    if (ok) {
      setTradeSuccessMsg('Trade proposal dispatched to foreign Prime Minister.');
      setTimeout(() => setTradeSuccessMsg(''), 4000);
    }
  };

  const handleProposeTreaty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!treatyToTeamId || !treatyType) return;
    const ok = await proposeTreaty(treatyType, treatyToTeamId);
    if (ok) {
      setTreatySuccessMsg(`Formal ${treatyType} Treaty proposed.`);
      setTimeout(() => setTreatySuccessMsg(''), 4000);
    }
  };

  const handleDeclareEmbargo = async (teamId: string) => {
    const ok = await declareEmbargo(teamId);
    if (ok) {
      setTreatySuccessMsg(`Embargo enacted against nation.`);
      setTimeout(() => setTreatySuccessMsg(''), 4000);
    }
  };

  const handleSendAid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aidToTeamId || aidAmount <= 0) return;
    await sendAid(aidToTeamId, aidStatType, aidAmount);
  };

  const handleContributeFund = async () => {
    if (contribTreasury <= 0) return;
    await contributeWorld(contribTreasury, 0, 0);
  };

  const handleUpdateTaxes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTeam || !currentUser) return;
    
    setIsTaxSubmitting(true);
    try {
        const res = await fetch('/api/team/taxes/update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                teamId: currentTeam.id,
                pmToken: currentUser.token,
                incomeTax: taxForm.incomeTax,
                corporateTax: taxForm.corporateTax,
                welfareSubsidy: taxForm.welfareSubsidy
            })
        });
        if (!res.ok) {
            const data = await res.json();
            throw new Error(data.error || 'Failed to update taxes');
        }
    } catch (err: any) {
        alert(err.message);
    } finally {
        setIsTaxSubmitting(false);
    }
  };

  const handleOperateAction = async (actionId: string) => {
    if (!currentTeam || !currentUser) return;
    
    setIsOpSubmitting(true);
    try {
        const res = await fetch('/api/actions/operate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                teamId: currentTeam.id,
                actionId,
                token: currentUser.token,
            })
        });
        if (!res.ok) {
            const data = await res.json();
            throw new Error(data.error || 'Failed to execute operational action');
        }
    } catch (err: any) {
        alert(err.message);
    } finally {
        setIsOpSubmitting(false);
    }
  };

  const handleTogglePolicy = async (policyId: string) => {
    if (!currentTeam || !currentUser) return;
    
    setIsPolicySubmitting(true);
    try {
        const res = await fetch('/api/policies/toggle', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                teamId: currentTeam.id,
                policyId,
                token: currentUser.token,
            })
        });
        if (!res.ok) {
            const data = await res.json();
            throw new Error(data.error || 'Failed to toggle policy');
        }
    } catch (err: any) {
        alert(err.message);
    } finally {
        setIsPolicySubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Prime Minister Sovereign Header Bar */}
      <div className="bg-[#12131c] border border-[#c9a227]/30 rounded-2xl p-5 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#c9a227] to-transparent" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#1a1c29] border border-[#c9a227]/40 flex items-center justify-center text-[#d4af37] shadow-md">
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-100 font-serif-heading tracking-wide">
                  {currentTeam.name}
                </h2>
                <span className="px-2 py-0.5 rounded bg-[#0a0a0f] border border-[#2e3144] text-[#d4af37] text-xs font-mono font-bold">
                  {currentTeam.code}
                </span>
                <span className="text-xs uppercase tracking-widest text-[#8b93a6] font-mono">
                  • {currentTeam.zoneName}
                </span>
              </div>
              <p className="text-xs text-[#8b93a6] mt-0.5">
                Executive Sovereign Authority: <span className="text-slate-200 font-semibold">{currentUser?.name}</span> (Prime Minister)
              </p>
            </div>
          </div>

          {/* Quick Metrics Bar & Physical Stockpiles */}
          <div className="flex flex-col gap-2 pb-1 lg:pb-0 overflow-x-auto">
            {/* Row 1: Core Financials & Stats */}
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              <div className="bg-[#0a0a0f] border border-[#232533] px-3.5 py-2 rounded-xl flex items-center gap-2.5">
                <GameIconTreasury className="w-5 h-5 shrink-0" />
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-[#555b70] block font-bold">Treasury</span>
                  <span className="text-sm font-bold text-[#d4af37] font-mono">${currentTeam.stats.treasury}B</span>
                </div>
              </div>
              <div className="bg-[#0a0a0f] border border-[#232533] px-3.5 py-2 rounded-xl flex items-center gap-2.5">
                <GameIconGdp className="w-5 h-5 shrink-0" />
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-[#555b70] block font-bold">GDP</span>
                  <span className="text-sm font-bold text-slate-200 font-mono">${currentTeam.stats.gdp}B</span>
                </div>
              </div>
              <div className="bg-[#0a0a0f] border border-[#232533] px-3.5 py-2 rounded-xl flex items-center gap-2.5">
                <GameIconActionPoints className="w-5 h-5 shrink-0" />
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-[#555b70] block font-bold">AP</span>
                  <span className="text-sm font-bold text-[#c9a227] font-mono">{currentTeam.actionPoints}/{currentTeam.maxActionPoints}</span>
                </div>
              </div>
              <div className="bg-[#0a0a0f] border border-[#232533] px-3.5 py-2 rounded-xl flex items-center gap-2.5">
                <GameIconHappiness className="w-5 h-5 shrink-0" />
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-[#555b70] block font-bold">Happiness</span>
                  <span className="text-sm font-bold text-emerald-400 font-mono">{currentTeam.stats.happiness}%</span>
                </div>
              </div>
              <div className="bg-[#0a0a0f] border border-[#232533] px-3.5 py-2 rounded-xl flex items-center gap-2.5">
                <Users className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-[#555b70] block font-bold">Pop. Mood</span>
                  <span className="text-sm font-bold text-slate-300 font-mono">{currentTeam.stats.populationSatisfaction?.toFixed(1) || 50}%</span>
                </div>
              </div>
            </div>

            {/* Row 2: Physical Stockpiles */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0 overflow-x-auto pb-1 custom-scrollbar">
              {Object.keys(currentTeam.stats.resources).filter(r => r !== 'treasury' && r !== 'credit').map(resId => {
                const res = currentTeam.stats.resources[resId];
                if (!res) return null;
                
                const isShortage = res.stockpile < res.requiredReserve;
                let Icon = Factory;
                if (resId === 'food' || resId === 'wheat' || resId === 'meat' || resId === 'produce') Icon = Wheat;
                if (resId === 'wood' || resId === 'water') Icon = Leaf;
                if (resId === 'cement' || resId === 'steel' || resId === 'aluminum' || resId === 'iron' || resId === 'copper') Icon = Building2;
                if (resId === 'energy' || resId === 'oil' || resId === 'coal' || resId === 'fuel' || resId === 'uranium') Icon = Radio;
                if (resId === 'consumerGoods' || resId === 'medicine' || resId === 'vehicles' || resId === 'arms') Icon = Truck;

                return (
                  <div key={resId} className={`bg-[#0a0a0f] border ${isShortage ? 'border-rose-500/50 bg-rose-500/10' : 'border-[#232533]'} px-3 py-1.5 rounded-lg flex items-center gap-2 shrink-0`}>
                    <Icon className={`w-4 h-4 ${isShortage ? 'text-rose-400 animate-pulse' : 'text-slate-400'}`} />
                    <div>
                      <span className="text-[8px] uppercase tracking-wider text-[#555b70] block font-bold">
                        {resId} {isShortage && <span className="text-rose-500 font-bold">!</span>}
                      </span>
                      <span className={`text-xs font-bold font-mono ${isShortage ? 'text-rose-400' : 'text-slate-300'}`}>
                        {Math.floor(res.stockpile)} <span className="text-[9px] text-[#555b70] font-normal">/ {Math.max(1, res.requiredReserve)}</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* PENDING MINISTERIAL RATIFICATIONS QUEUE (Crucial requirement from prompt) */}
      {pendingRequests.length > 0 && (
        <div id="pending_ratifications_queue" className="bg-[#151724] border-2 border-[#c9a227] rounded-2xl p-5 shadow-[0_0_25px_rgba(201,162,39,0.2)] animate-pulse-slow">
          <div className="flex items-center justify-between pb-3 border-b border-[#2b2e42] mb-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#c9a227] animate-ping" />
              <h3 className="text-sm font-bold uppercase tracking-widest text-[#d4af37] font-serif-heading">
                Pending Ministerial Ratifications ({pendingRequests.length})
              </h3>
            </div>
            <span className="text-[11px] text-[#8b93a6] font-mono">
              Prime Minister Decree Required for Office Access
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {pendingRequests.map((req) => (
              <div
                key={req.id}
                className="bg-[#0a0a0f] border border-[#c9a227]/40 rounded-xl p-4 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-100 font-serif-heading">{req.playerName}</span>
                    <span className="text-[10px] text-[#8b93a6] font-mono">
                      {new Date(req.requestedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#d4af37]">
                    <FileCheck className="w-3.5 h-3.5 text-[#c9a227]" />
                    <span>{ROLE_LABELS[req.role]}</span>
                  </div>
                  <p className="text-[11px] text-[#8b93a6] mt-2">
                    Petitioning for ministerial appointment and access to sovereign sector reserves.
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-[#1e2030]">
                  <button
                    type="button"
                    onClick={() => approveMinister(req.id, 'APPROVE')}
                    className="flex-1 py-2 px-3 rounded-lg bg-[#181a28] border border-[#c9a227] text-[#d4af37] hover:bg-[#222538] text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Ratify</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => approveMinister(req.id, 'REJECT')}
                    className="py-2 px-3 rounded-lg bg-[#171318] border border-rose-800/60 text-rose-400 hover:bg-rose-950/60 text-xs font-semibold uppercase tracking-wider transition-all flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Decline</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Navigation Sub-Tabs for Prime Minister Console */}
      <div className="bg-[#12131c] border border-[#232533] rounded-xl p-1.5 flex flex-wrap items-center gap-1.5 overflow-x-auto shadow-md">
        {[
          { id: 'OVERVIEW', label: 'Overview & Recommendations', icon: Building2 },
          { id: 'GOVERNMENT', label: 'Government & Operations', icon: Gavel },
          { id: 'DEVELOPMENT', label: 'Development Directives', icon: Coins },
          { id: 'DIPLOMACY', label: 'Foreign Diplomacy', icon: ArrowLeftRight, badge: pendingIncomingTrades.length > 0 ? pendingIncomingTrades.length : undefined },
          { id: 'CABINET', label: 'Cabinet Members', icon: Users, badge: pendingRequests.length > 0 ? pendingRequests.length : undefined },
          { id: 'CRISIS', label: 'Crisis War Room', icon: AlertTriangle, alert: !!currentTeam.activeCrisis && !currentTeam.activeCrisis.isResolved },
          { id: 'COUNCIL', label: 'UN Council', icon: Globe2 },
          { id: 'AUCTIONS', label: 'Auctions', icon: Gavel },
        ].map(({ id, label, icon: Icon, alert, badge }) => {
          const isActive = activePmSection === id;
          return (
            <button
              key={id}
              type="button"
              id={`pm_tab_${id.toLowerCase()}`}
              onClick={() => setActivePmSection(id as any)}
              className={`flex-1 min-w-[130px] py-2.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer relative ${
                isActive
                  ? 'bg-[#1b1e2c] text-[#d4af37] border border-[#c9a227]/40 shadow-sm'
                  : 'text-[#8b93a6] hover:text-slate-200 hover:bg-[#151622]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#c9a227]' : 'text-[#555a6d]'}`} />
              <span className="font-serif-heading tracking-wider truncate">{label}</span>
              {badge !== undefined && (
                <span className="px-1.5 py-0.2 rounded-full bg-[#c9a227] text-[#0a0a0f] text-[10px] font-bold font-mono">
                  {badge}
                </span>
              )}
              {alert && (
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              )}
            </button>
          );
        })}
      </div>

      {/* SECTION 8: AUCTIONS */}
      {activePmSection === 'AUCTIONS' && (
        <div className="bg-[#12131c] border border-[#232533] rounded-xl p-4 sm:p-6">
          <AuctionParticipationTab />
        </div>
      )}

      {/* SECTION 1: OVERVIEW */}
      {activePmSection === 'OVERVIEW' && (
        <div className="space-y-6">
          {/* Sovereign Indicators Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Food Security', val: currentTeam.stats.food, icon: GameIconFood },
              { label: 'Energy Grid', val: currentTeam.stats.energy, icon: GameIconEnergy },
              { label: 'Tech & R&D', val: currentTeam.stats.technology, icon: GameIconTechnology },
              { label: 'Infrastructure', val: currentTeam.stats.infrastructure, icon: GameIconInfrastructure },
            ].map(({ label, val, icon: Icon }) => (
              <div key={label} className="bg-[#12131c] border border-[#232533] p-4 rounded-xl">
                <div className="flex items-center justify-between text-xs text-[#8b93a6] mb-1">
                  <span>{label}</span>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold font-mono text-slate-100">{val}</span>
                  <span className="text-xs text-[#555b70]">/100</span>
                </div>
                <div className="mt-2 w-full bg-[#0a0a0f] h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[#c9a227]/40 to-[#c9a227] rounded-full" 
                    style={{ width: `${Math.min(100, Math.max(0, val))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Quick Cabinet Status & Threat Advisory */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Cabinet Summary */}
            <div className="bg-[#12131c] border border-[#232533] rounded-xl p-5 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-widest text-[#d4af37] font-serif-heading">
                National Cabinet Roster
              </h4>
              <div className="space-y-2.5">
                {[
                  { role: 'PRIME_MINISTER' as Role, label: 'Prime Minister', player: currentTeam.players.PRIME_MINISTER, icon: Crown },
                  { role: 'MINISTER_AGRI' as Role, label: 'Minister of Agriculture', player: currentTeam.players.MINISTER_AGRI, icon: GameIconFood },
                  { role: 'MINISTER_INDUSTRY' as Role, label: 'Minister of Industry', player: currentTeam.players.MINISTER_INDUSTRY, icon: GameIconEnergy },
                  { role: 'MINISTER_TECH' as Role, label: 'Minister of Tech & Welfare', player: currentTeam.players.MINISTER_TECH, icon: GameIconTechnology },
                ].map(({ role, label, player, icon: Icon }) => (
                  <div key={role} className="flex items-center justify-between p-2.5 rounded-lg bg-[#0a0a0f] border border-[#1d1f2b] text-xs">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4" />
                      <span className="font-semibold text-slate-200">{label}</span>
                    </div>
                    {player ? (
                      <span className="text-emerald-400 font-mono font-medium flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        {player.name}
                      </span>
                    ) : (
                      <span className="text-[#555a6d] font-mono italic">Vacant (Awaiting Delegate)</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Strategic Threat & Crisis Warning */}
            <div className="bg-[#12131c] border border-[#232533] rounded-xl p-5 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-widest text-[#d4af37] font-serif-heading">
                Summit Strategic Situation
              </h4>
              <div className="bg-[#0a0a0f] p-3 rounded-lg border border-[#1d1f2b] space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#8b93a6]">Planetary Threat Level:</span>
                  <span className={`font-bold font-mono ${ (gameState?.threatMeter || 0) > 60 ? 'text-rose-400' : 'text-[#d4af37]'}`}>
                    {gameState?.threatMeter || 75}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#8b93a6]">Active Crisis Status:</span>
                  <span className="font-semibold text-slate-200">
                    {currentTeam.activeCrisis ? (
                      currentTeam.activeCrisis.isResolved ? 'Resolved' : 'Urgent Shock Active'
                    ) : 'Stable / No Active Shocks'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#8b93a6]">Global Relief Fund:</span>
                  <span className="font-mono text-[#c9a227] font-bold">${gameState?.globalFund || 0}B</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActivePmSection('CRISIS')}
                className="w-full py-2 px-3 rounded-lg border border-[#c9a227]/40 bg-[#171926] text-[#d4af37] text-xs font-bold uppercase tracking-wider hover:bg-[#1e2233] transition-all cursor-pointer text-center"
              >
                Inspect Crisis War Room
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 9: GOVERNMENT & OPERATIONS */}
      {activePmSection === 'GOVERNMENT' && (
        <div className="space-y-6">
          {/* Taxation & Demographics Engine */}
          <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100 font-serif-heading tracking-wide">
                  Domestic Policy & Taxation
                </h3>
                <p className="text-xs text-[#8b93a6]">
                  Adjust national tax rates and welfare budgets. These directly impact Citizen Happiness and Disposable Income.
                </p>
              </div>
              <Gavel className="w-5 h-5 text-[#c9a227]" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Sliders */}
                <form onSubmit={handleUpdateTaxes} className="lg:col-span-2 space-y-5 bg-[#0a0a0f] p-4 rounded-xl border border-[#232533]">
                    <div>
                        <div className="flex justify-between mb-1">
                            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Income Tax</label>
                            <span className="text-xs text-[#c9a227] font-mono">{taxForm.incomeTax}%</span>
                        </div>
                        <input 
                            type="range" min="0" max="60" 
                            value={taxForm.incomeTax} 
                            onChange={e => setTaxForm({...taxForm, incomeTax: Number(e.target.value)})}
                            className="w-full accent-[#c9a227]" 
                        />
                        <p className="text-[10px] text-slate-500 mt-1">Directly reduces Disposable Income. High rates plummet Citizen Happiness.</p>
                    </div>
                    <div>
                        <div className="flex justify-between mb-1">
                            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Corporate Tax</label>
                            <span className="text-xs text-[#c9a227] font-mono">{taxForm.corporateTax}%</span>
                        </div>
                        <input 
                            type="range" min="0" max="60" 
                            value={taxForm.corporateTax} 
                            onChange={e => setTaxForm({...taxForm, corporateTax: Number(e.target.value)})}
                            className="w-full accent-[#c9a227]" 
                        />
                        <p className="text-[10px] text-slate-500 mt-1">Impacts GDP growth and industrial production. High rates risk capital flight.</p>
                    </div>
                    <div>
                        <div className="flex justify-between mb-1">
                            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Welfare & Subsidies Budget</label>
                            <span className="text-xs text-[#c9a227] font-mono">${taxForm.welfareSubsidy}B</span>
                        </div>
                        <input 
                            type="range" min="0" max="200" step="5"
                            value={taxForm.welfareSubsidy} 
                            onChange={e => setTaxForm({...taxForm, welfareSubsidy: Number(e.target.value)})}
                            className="w-full accent-[#c9a227]" 
                        />
                        <p className="text-[10px] text-slate-500 mt-1">Costs Treasury directly but significantly boosts Citizen Happiness.</p>
                    </div>
                    
                    <button 
                        type="submit"
                        disabled={isTaxSubmitting}
                        className="w-full py-2.5 bg-[#c9a227]/10 hover:bg-[#c9a227]/20 border border-[#c9a227]/50 text-[#d4af37] text-xs font-bold uppercase tracking-wider rounded-lg transition-colors"
                    >
                        {isTaxSubmitting ? 'Enacting...' : 'Enact New Fiscal Policy'}
                    </button>
                </form>

                {/* Demographics */}
                <div className="space-y-4 bg-[#0a0a0f] p-4 rounded-xl border border-[#232533]">
                    <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider border-b border-[#232533] pb-2">National Demographics</h4>
                    
                    <div>
                        <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                            <span>Urban ({currentTeam.stats.demographics?.urbanRatio || 60}%)</span>
                            <span>Rural ({currentTeam.stats.demographics?.ruralRatio || 40}%)</span>
                        </div>
                        <div className="w-full bg-[#1a1c29] h-2 rounded-full flex overflow-hidden">
                            <div className="bg-indigo-500 h-full" style={{ width: `${currentTeam.stats.demographics?.urbanRatio || 60}%` }} />
                            <div className="bg-emerald-500 h-full" style={{ width: `${currentTeam.stats.demographics?.ruralRatio || 40}%` }} />
                        </div>
                    </div>
                    
                    <div>
                        <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 mt-4">Wealth Distribution</h5>
                        <div className="space-y-2">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-rose-400" />
                                <span className="text-xs text-slate-300 flex-1">Lower Income</span>
                                <span className="text-xs font-mono text-[#c9a227]">{currentTeam.stats.demographics?.wealthDistribution?.poor || 40}%</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-amber-400" />
                                <span className="text-xs text-slate-300 flex-1">Middle Class</span>
                                <span className="text-xs font-mono text-[#c9a227]">{currentTeam.stats.demographics?.wealthDistribution?.middleClass || 40}%</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                                <span className="text-xs text-slate-300 flex-1">Upper Class</span>
                                <span className="text-xs font-mono text-[#c9a227]">{currentTeam.stats.demographics?.wealthDistribution?.rich || 20}%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
          </div>

          {/* National Policies */}
          <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100 font-serif-heading tracking-wide">
                  National Policies & Mandates
                </h3>
                <p className="text-xs text-[#8b93a6]">
                  Policies provide long-term continuous effects to production, consumption, and happiness, but require upkeep.
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {POLICIES.map((policy) => {
                   const isActive = (currentTeam.activePolicies || []).includes(policy.id);
                   let canAfford = true;
                   if (!isActive && currentTeam.stats.treasury < policy.upfrontTreasury) canAfford = false;
                   if (!isActive && currentTeam.actionPoints < policy.upfrontAp) canAfford = false;
                   
                   return (
                     <div key={policy.id} className={`p-4 rounded-xl border flex flex-col justify-between space-y-3 transition-colors ${isActive ? 'bg-[#c9a227]/10 border-[#c9a227]/50' : 'bg-[#0a0a0f] border-[#232533]'}`}>
                       <div>
                           <div className="flex items-center justify-between">
                               <span className="text-sm font-bold text-slate-100 font-serif-heading">{policy.name}</span>
                               {isActive && <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-[10px] uppercase font-bold text-emerald-400">Active</span>}
                           </div>
                           <p className="text-xs text-[#8b93a6] mt-2 leading-relaxed">{policy.description}</p>
                           
                           {/* Impact */}
                           <div className="mt-3 grid grid-cols-2 gap-2 text-[10px] uppercase font-mono tracking-wider">
                               <div className="bg-black/30 p-2 rounded text-[#d4af37]">
                                   Upkeep: ${policy.upkeepTreasury}B / tick
                               </div>
                               <div className={`bg-black/30 p-2 rounded ${policy.happinessImpact > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                   Happiness: {policy.happinessImpact > 0 ? '+' : ''}{policy.happinessImpact}
                               </div>
                           </div>
                       </div>
                       
                       <button
                           onClick={() => handleTogglePolicy(policy.id)}
                           disabled={isPolicySubmitting || (!isActive && !canAfford)}
                           className={`w-full py-2 rounded-lg text-xs font-bold uppercase transition-colors ${isActive ? 'bg-rose-500/20 text-rose-400 hover:bg-rose-500/30' : 'bg-[#181a28] border border-[#3b3e58] text-[#8b93a6] hover:text-slate-100 hover:border-[#c9a227]'} disabled:opacity-50 disabled:cursor-not-allowed`}
                       >
                           {isActive ? 'Revoke Policy' : `Enact Policy ($${policy.upfrontTreasury}B, ${policy.upfrontAp} AP)`}
                       </button>
                     </div>
                   );
               })}
            </div>
          </div>

          {/* Operational Actions Grid */}
          <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100 font-serif-heading tracking-wide">
                  Operational & Market Directives
                </h3>
                <p className="text-xs text-[#8b93a6]">
                  Immediate operational actions to manage production, infrastructure, and physical resource shortages.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {OPERATIONAL_ACTIONS.map((action) => {
                // Check if user can afford the action
                let canAfford = true;
                if (action.cost.treasury && currentTeam.stats.treasury < action.cost.treasury) canAfford = false;
                if (action.cost.ap && currentTeam.actionPoints < action.cost.ap) canAfford = false;
                if (action.cost.resources) {
                    for (const [resKey, costAmt] of Object.entries(action.cost.resources)) {
                        if (!currentTeam.stats.resources[resKey] || currentTeam.stats.resources[resKey].stockpile < costAmt) {
                            canAfford = false;
                        }
                    }
                }

                return (
                  <div key={action.id} className="p-4 rounded-xl bg-[#0a0a0f] border border-[#232533] flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-100 font-serif-heading">{action.title}</span>
                        <span className="px-2 py-0.5 rounded bg-[#1a1c29] border border-[#2d3148] text-[10px] uppercase font-bold text-[#8b93a6]">
                            {action.category}
                        </span>
                      </div>
                      <p className="text-xs text-[#8b93a6] mt-2 leading-relaxed h-10 overflow-hidden">
                        {action.description}
                      </p>
                      <div className="mt-2 text-[11px] font-mono text-[#d4af37] bg-[#1a1c29] px-2 py-1 rounded border border-[#c9a227]/20">
                          {action.expectedImpactString || 'Effect varies.'}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!canAfford || isOpSubmitting}
                      onClick={() => handleOperateAction(action.id)}
                      className={`w-full py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all border ${
                        canAfford
                          ? 'bg-[#181a28] border-[#c9a227]/40 text-[#c9a227] hover:bg-[#c9a227]/10'
                          : 'bg-[#111219] border-[#232533] text-[#555b70] cursor-not-allowed'
                      }`}
                    >
                      Execute Directive
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: CABINET ROSTER & APPROVALS */}
      {activePmSection === 'CABINET' && (
        <div className="space-y-6">
          {/* Nation Invite Code & Delegation Command Header */}
          <div className="bg-gradient-to-r from-[#161828] to-[#10121d] border border-[#2d3148] rounded-2xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1 max-w-xl">
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4 text-[#c9a227]" />
                <h3 className="text-base font-bold text-slate-100 font-serif-heading tracking-wide">
                  Cabinet Governance & Sovereign Appointments
                </h3>
              </div>
              <p className="text-xs text-[#8b93a6] leading-relaxed">
                As Prime Minister of <strong>{currentTeam.name}</strong>, invite 3 teammates to your nation using your invite code. Appoint them to the ministerial portfolios below to ready your nation for summit operations.
              </p>
            </div>

            {/* Invite Code Badge */}
            <div className="bg-[#0b0c14] border border-[#2c3047] p-3 rounded-xl flex items-center gap-3 w-full md:w-auto justify-between shadow-inner">
              <div>
                <div className="text-[10px] uppercase font-mono text-[#747e98]">
                  Nation Invite Code
                </div>
                <div className="font-mono text-xl font-bold tracking-widest text-[#f3f4f6]">
                  {currentTeam.code}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(currentTeam.code);
                  setCopiedCode(true);
                  setTimeout(() => setCopiedCode(false), 2000);
                }}
                className="px-3.5 py-2 rounded-lg bg-[#1c1f30] hover:bg-[#262b42] border border-[#323854] text-xs text-[#e1e5f0] flex items-center gap-1.5 transition-all cursor-pointer"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400 font-medium">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#c9a227]" />
                    <span>Copy Code</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Action Error Alert */}
          {cabinetActionError && (
            <div className="p-3 bg-[#261215] border border-[#522126] text-[#ff8080] rounded-xl text-xs flex items-center justify-between">
              <span>{cabinetActionError}</span>
              <button onClick={() => setCabinetActionError(null)} className="text-[#ff8080] hover:underline text-xs">
                Dismiss
              </button>
            </div>
          )}

          {/* Antechamber: Unassigned Teammates Who Joined with Code */}
          {(currentTeam.unassignedMembers || []).length > 0 && (
            <div className="bg-[#121422] border border-[#272b44] rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#c9a227] uppercase tracking-wider font-serif-heading">
                <UserPlus className="w-4 h-4" />
                <span>Delegates Awaiting Portfolio Appointment ({(currentTeam.unassignedMembers || []).length})</span>
              </div>
              <p className="text-xs text-[#828ba3]">
                These delegates have joined using your invite code and are waiting to be seated.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                {(currentTeam.unassignedMembers || []).map((member) => (
                  <div key={member.id} className="p-3 bg-[#0c0d15] border border-[#23273e] rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-100">{member.name}</span>
                      <span className="w-2 h-2 rounded-full bg-emerald-400" title="Connected" />
                    </div>

                    {assigningMemberId === member.id ? (
                      <div className="space-y-1.5 pt-1">
                        <span className="text-[10px] text-[#76809c] font-mono block">Assign to:</span>
                        {[
                          { role: 'FINANCE_MINISTER' as Role, label: 'Finance Minister' },
                          { role: 'HEALTH_ENVIRONMENT_MINISTER' as Role, label: 'Health & Env Minister' },
                          { role: 'INFRASTRUCTURE_TRANSPORT_MINISTER' as Role, label: 'Infra & Transport Minister' },
                        ].map((p) => (
                          <button
                            key={p.role}
                            type="button"
                            onClick={async () => {
                              setCabinetActionError(null);
                              const res = await assignMinisterRole(member.id, p.role);
                              if (!res.success) {
                                setCabinetActionError(res.error || 'Failed to appoint minister');
                              } else {
                                setAssigningMemberId(null);
                              }
                            }}
                            className="w-full text-left px-2.5 py-1.5 bg-[#171928] hover:bg-[#22273d] border border-[#2c314d] rounded text-xs text-slate-200 cursor-pointer"
                          >
                            {p.label}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => setAssigningMemberId(null)}
                          className="text-[10px] text-[#717b96] hover:underline"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setAssigningMemberId(member.id)}
                          className="flex-1 py-1 px-2.5 bg-gradient-to-r from-[#c9a227] to-[#e4be42] text-[#0a0a0f] font-semibold text-xs rounded-lg hover:brightness-110 transition-all flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Briefcase className="w-3 h-3" />
                          <span>Appoint Portfolio</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm('Remove this delegate from the nation?')) return;
                            const res = await removeCabinetMember(member.id);
                            if (!res.success) setCabinetActionError(res.error || 'Failed to remove member');
                          }}
                          className="p-1.5 bg-[#1f1518] hover:bg-[#331c22] border border-[#4d212a] rounded-lg text-[#ff8080] cursor-pointer"
                          title="Remove from delegation"
                        >
                          <UserMinus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3 Ministerial Seats */}
          <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-widest text-[#d4af37] font-serif-heading">
                Ministerial Portfolio Seats (3 Appointees)
              </h4>
              <span className="text-[11px] font-mono text-[#78839d]">
                {currentTeam.isReady ? 'Nation Ready (4/4)' : 'Assembling (Requires 4 filled seats)'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { 
                  role: 'FINANCE_MINISTER' as Role, 
                  label: 'Finance Minister', 
                  player: currentTeam.players.FINANCE_MINISTER || currentTeam.players.MINISTER_AGRI,
                  icon: Coins,
                  desc: 'Controls treasury reserves, national budgets, international commerce & grain market stability.'
                },
                { 
                  role: 'HEALTH_ENVIRONMENT_MINISTER' as Role, 
                  label: 'Health & Environment Minister', 
                  player: currentTeam.players.HEALTH_ENVIRONMENT_MINISTER || currentTeam.players.MINISTER_TECH,
                  icon: Leaf,
                  desc: 'Directs public healthcare resilience, medical stockpile, environmental mitigation & green recovery.'
                },
                { 
                  role: 'INFRASTRUCTURE_TRANSPORT_MINISTER' as Role, 
                  label: 'Infrastructure & Transport Minister', 
                  player: currentTeam.players.INFRASTRUCTURE_TRANSPORT_MINISTER || currentTeam.players.MINISTER_INDUSTRY,
                  icon: Truck,
                  desc: 'Directs national power grid, automated transport networks, logistics corridors & industrial modernization.'
                },
              ].map(({ role, label, player, icon: Icon, desc }) => {
                const pendingForThisRole = pendingRequests.find((r) => r.role === role);

                return (
                  <div key={role} className="bg-[#0a0a0f] border border-[#232533] rounded-xl p-4 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4 text-[#c9a227]" />
                          <span className="text-sm font-bold text-slate-100 font-serif-heading">{label}</span>
                        </div>
                        {player ? (
                          <span className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-800/60 text-emerald-400 text-[10px] font-mono font-bold">
                            OCCUPIED
                          </span>
                        ) : pendingForThisRole ? (
                          <span className="px-2 py-0.5 rounded bg-[#1f1b0a] border border-[#c9a227]/50 text-[#d4af37] text-[10px] font-mono font-bold animate-pulse">
                            APPLICATION PENDING
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-[#141520] border border-[#262838] text-[#555a6d] text-[10px] font-mono">
                            VACANT
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-[#8b93a6] leading-relaxed">
                        {desc}
                      </p>

                      {player && (
                        <div className="mt-2 p-2.5 rounded-lg bg-[#12131c] border border-[#1e202f] text-xs flex items-center justify-between">
                          <span className="text-[#8b93a6]">Appointed:</span>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-100">{player.name}</span>
                            <button
                              type="button"
                              onClick={async () => {
                                if (!window.confirm(`Vacate seat for ${player.name}?`)) return;
                                const res = await removeCabinetMember(player.id);
                                if (!res.success) setCabinetActionError(res.error || 'Failed to vacate seat');
                              }}
                              className="text-[10px] text-[#ff8080] hover:underline cursor-pointer"
                              title="Vacate seat"
                            >
                              Vacate
                            </button>
                          </div>
                        </div>
                      )}

                      {pendingForThisRole && (
                        <div className="mt-2 p-3 rounded-lg bg-[#161826] border border-[#c9a227]/40 space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#8b93a6]">Applicant:</span>
                            <span className="font-bold text-slate-100">{pendingForThisRole.playerName}</span>
                          </div>
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => approveMinister(pendingForThisRole.id, 'APPROVE')}
                              className="flex-1 py-1.5 px-2 rounded bg-[#1a1d2e] border border-[#c9a227] text-[#d4af37] text-xs font-bold uppercase tracking-wider hover:bg-[#22263d] transition-all cursor-pointer"
                            >
                              Ratify Appointment
                            </button>
                            <button
                              type="button"
                              onClick={() => approveMinister(pendingForThisRole.id, 'REJECT')}
                              className="py-1.5 px-2 rounded bg-[#171318] border border-rose-800/60 text-rose-400 text-xs font-semibold uppercase tracking-wider hover:bg-rose-950/60 transition-all cursor-pointer"
                            >
                              Decline
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: DEVELOPMENT DIRECTIVES (AP) */}
      {activePmSection === 'DEVELOPMENT' && (
        <div className="space-y-6">

          {/* Active Sovereign Building Queue */}
          <BuildingConstructionQueue />

          <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100 font-serif-heading tracking-wide">
                  Sovereign Development Directives
                </h3>
                <p className="text-xs text-[#8b93a6]">
                  Deploy national capital and executive Action Points (AP) to fortify strategic reserves.
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs text-[#8b93a6] block">Active Projects</span>
                <span className="text-sm font-bold font-mono text-[#c9a227]">{(currentTeam.activeProjects || []).filter(p => {
                    const act = DEVELOPMENT_CATALOG.find(a => a.id === p.actionId);
                    return act && act.durationSeconds > 0 && act.category !== 'Governance' && act.category !== 'Diplomacy';
                }).length} / {currentTeam.constructionYards || 3} Yards</span>
                <span className="text-xs text-[#8b93a6] block mt-1">Available AP</span>
                <span className="text-xl font-bold font-mono text-[#c9a227]">{currentTeam.actionPoints} AP</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-4 mt-2">
               {categories.map(cat => (
                   <button
                       key={cat}
                       onClick={() => setActiveCategory(cat)}
                       className={`px-3 py-1.5 text-[10px] font-bold rounded-lg border uppercase tracking-wider transition-colors ${activeCategory === cat ? 'bg-amber-900/40 text-amber-400 border-amber-700' : 'bg-[#181a28] text-[#8b93a6] border-[#2d3148] hover:text-slate-100 hover:border-[#383c52]'}`}
                   >
                       {cat}
                   </button>
               ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {DEVELOPMENT_CATALOG.filter(a => {
                  // Role check
                  if (a.role !== 'PRIME_MINISTER' && a.role !== 'ANY') return false;
                  // Category filter
                  if (activeCategory !== 'ALL' && a.category !== activeCategory) return false;
                  
                  // Prerequisite checks for visibility
                  if (a.prerequisites) {
                      if (a.prerequisites.minDevLevel && (currentTeam.developmentLevel || 1) < a.prerequisites.minDevLevel) return false;
                      if (a.prerequisites.requiredActionIds) {
                          const missing = a.prerequisites.requiredActionIds.filter(id => !currentTeam.completedActionIds?.includes(id));
                          if (missing.length > 0) return false; // Hide if prerequisites aren't met
                      }
                      if (a.prerequisites.requireActiveCrisisId && currentTeam.activeCrisis?.crisisId !== a.prerequisites.requireActiveCrisisId) return false;
                  }
                  
                  return true;
              }).map((action) => {
                const isApplied = currentTeam.appliedActionIds.includes(action.id);
                const canAfford = currentTeam.actionPoints >= action.costAp && currentTeam.stats.treasury >= action.costTreasury;

                return (
                  <div
                    key={action.id}
                    className={`p-4 rounded-xl border flex flex-col justify-between space-y-3 ${
                      isApplied 
                        ? 'bg-[#0d0e15] border-[#1f212f] opacity-60' 
                        : 'bg-[#0a0a0f] border-[#232533] hover:border-[#383c52]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-100 font-serif-heading">{action.title}</span>
                        <div className="flex flex-col items-end gap-1 text-xs font-mono">
                          <div className="flex items-center gap-2">
                              <span className="text-[#c9a227]">{action.costAp} AP</span>
                              {action.costTreasury > 0 && (
                                <span className="text-[#d4af37]">${action.costTreasury}B</span>
                              )}
                          </div>
                          {action.resourceCost && Object.keys(action.resourceCost).length > 0 && (
                              <div className="text-[10px] text-rose-400">
                                  {Object.entries(action.resourceCost).map(([res, cost]) => `${cost} ${res}`).join(', ')}
                              </div>
                          )}
                        </div>
                      </div>

                      {/* Active Construction & Cooldown Status */}
                      <ActionCardBuildingIndicator actionId={action.id} />

                      <p className="text-xs text-[#8b93a6] mt-2 leading-relaxed">
                        {action.description}
                      </p>

                      <div className="mt-2.5 flex flex-wrap gap-2 text-[11px]">
                        {action.statEffects && Object.entries(action.statEffects).map(([k, v]) => (
                          <span key={k} className="px-2 py-0.5 rounded bg-[#141624] border border-[#26283d] text-emerald-400 font-mono">
                            +{v} {STAT_LABELS[k as keyof CountryStats] || k}
                          </span>
                        ))}
                        {action.taxImpact && Object.entries(action.taxImpact).map(([k, v]) => (
                          <span key={k} className="px-2 py-0.5 rounded bg-blue-900/20 border border-blue-700/30 text-blue-400 font-mono">
                            {k}: {v}
                          </span>
                        ))}
                        {action.happinessImpact && (
                          <span className="px-2 py-0.5 rounded bg-pink-900/20 border border-pink-700/30 text-pink-400 font-mono">
                            +{action.happinessImpact} Happiness
                          </span>
                        )}
                        {action.productionEffects && Object.entries(action.productionEffects).map(([k, v]) => (
                          <span key={k} className="px-2 py-0.5 rounded bg-emerald-900/20 border border-emerald-700/30 text-emerald-400 font-mono">
                            +{v} {k.toUpperCase()} Prod/tick
                          </span>
                        ))}
                        {action.consumptionEffects && Object.entries(action.consumptionEffects).map(([k, v]) => (
                          <span key={k} className="px-2 py-0.5 rounded bg-rose-900/20 border border-rose-700/30 text-rose-400 font-mono">
                            -{v} {k.toUpperCase()} Cons/tick
                          </span>
                        ))}
                      </div>
                    </div>

                    <ActionCardButton
                      id={`pm_action_btn_${action.id}`}
                      actionId={action.id}
                      isApplied={isApplied}
                      disabled={!canAfford}
                      isSubmitting={false}
                      onClick={() => spendAction(action.id)}
                      executionLabel={action.executionLabel}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: CRISIS WAR ROOM */}
      {activePmSection === 'CRISIS' && (
        <div className="space-y-6">
          <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100 font-serif-heading tracking-wide">
                  Crisis Command War Room
                </h3>
                <p className="text-xs text-[#8b93a6]">
                  Evaluate systemic shocks, coordinate with line ministries, and authorize emergency stabilization funds.
                </p>
              </div>
              <ShieldAlert className="w-5 h-5 text-[#c9a227]" />
            </div>

            {currentTeam.activeCrisis ? (
              <div className="bg-[#0a0a0f] border border-[#c9a227]/40 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-base font-bold text-slate-100 font-serif-heading">
                    {currentTeam.activeCrisis.title}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded text-xs font-mono font-bold ${
                    currentTeam.activeCrisis.isResolved ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800' : 'bg-rose-950/60 text-rose-400 border border-rose-800'
                  }`}>
                    {currentTeam.activeCrisis.isResolved ? 'MITIGATED' : 'CRITICAL SHOCK'}
                  </span>
                </div>

                <p className="text-xs text-[#8b93a6] leading-relaxed">
                  {currentTeam.activeCrisis.briefing}
                </p>

                {/* Available responses from definition */}
                {!currentTeam.activeCrisis.isResolved && (
                  <div className="space-y-3 pt-3 border-t border-[#1e202f]">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#d4af37] block">
                      Executive Intervention Options
                    </span>

                    {[...GENERAL_CRISES_POOL, ...ZONAL_CRISES_POOL, WORLD_THREAT_CRISIS].find(c => c.id === currentTeam.activeCrisis?.crisisId)?.responseOptions.map((opt) => (
                      <div key={opt.id} className="p-3.5 rounded-lg bg-[#141624] border border-[#232538] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <span className="text-xs font-bold text-slate-200 block">{opt.title}</span>
                          <p className="text-[11px] text-[#8b93a6]">{opt.description}</p>
                          <div className="flex items-center gap-2 text-[10px] font-mono text-[#c9a227]">
                            <span>Cost: ${opt.costTreasury}B</span>
                            <span>• Mitigation Rate: {opt.mitigationRate}%</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => respondCrisis(currentTeam.activeCrisis!.crisisId, opt.id)}
                          className="py-1.5 px-4 rounded-lg bg-[#1c1f30] border border-[#c9a227] text-[#d4af37] text-xs font-bold uppercase tracking-wider hover:bg-[#252a42] transition-all cursor-pointer whitespace-nowrap"
                        >
                          Execute Response
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 border border-dashed border-[#232533] rounded-xl text-xs text-[#8b93a6]">
                No systemic shocks currently active in {currentTeam.name}. Line ministries report normal operational baselines.
              </div>
            )}
          </div>
        </div>
      )}

{/* SECTION 5: DIPLOMACY & BILATERAL TRADE */}
      {activePmSection === 'DIPLOMACY' && (
        <div className="space-y-6">
          <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-6">
            <div className="mb-4">
              <h3 className="text-sm font-serif-heading font-bold text-slate-100 mb-1">
                Diplomatic Treaties & Bilateral Trade
              </h3>
              <p className="text-xs text-[#8b93a6]">
                Forge formal alliances, ratify bilateral trade agreements, and monitor the global geopolitical landscape.
              </p>
            </div>

            {/* Global Diplomatic Stances Matrix */}
            <div className="bg-[#12131c] border border-[#2e3144] rounded-xl p-5 mb-6">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300 block mb-4">
                Global Diplomatic Web
              </span>
              <div className="flex flex-wrap gap-3">
                {gameState?.treaties.filter(t => t.status === 'ACTIVE').length === 0 ? (
                  <div className="text-xs text-[#8b93a6] italic">No active formal treaties on the global registry.</div>
                ) : (
                  gameState?.treaties.filter(t => t.status === 'ACTIVE').map(t => (
                    <div key={t.id} className={`px-3 py-2 rounded border text-xs font-semibold ${
                      t.type === 'ALLIANCE' ? 'bg-indigo-950/40 border-indigo-500/40 text-indigo-300' :
                      t.type === 'NON_AGGRESSION' ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300' :
                      'bg-rose-950/40 border-rose-500/40 text-rose-300'
                    }`}>
                      {t.type === 'ALLIANCE' && '🤝 Alliance: '}
                      {t.type === 'NON_AGGRESSION' && '🕊️ Non-Aggression: '}
                      {t.type === 'EMBARGO' && '🚫 Embargo: '}
                      {t.fromTeamName} & {t.toTeamName}
                    </div>
                  ))
                )}
              </div>
            </div>

            {(tradeSuccessMsg || treatySuccessMsg) && (
              <div className="p-3 mb-4 rounded-lg bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 text-xs font-semibold">
                {tradeSuccessMsg || treatySuccessMsg}
              </div>
            )}

            {/* Pending Incoming Treaties */}
            {pendingIncomingTreaties.length > 0 && (
              <div className="space-y-3 mb-6">
                <span className="text-xs font-bold uppercase tracking-wider text-[#d4af37] block font-serif-heading">
                  Incoming Treaties Requiring Ratification ({pendingIncomingTreaties.length})
                </span>

                <div className="space-y-2">
                  {pendingIncomingTreaties.map((tr) => (
                    <div key={tr.id} className="p-4 rounded-xl bg-[#0a0a0f] border border-[#c9a227]/40 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-slate-100 block">
                          {tr.type} proposed by {tr.fromTeamName}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => respondTreaty(tr.id, true)}
                          className="py-1.5 px-3 rounded-lg bg-[#1a1c2b] border border-[#c9a227] text-[#d4af37] text-xs font-bold uppercase tracking-wider hover:bg-[#23263a] transition-all cursor-pointer"
                        >
                          Ratify
                        </button>
                        <button
                          type="button"
                          onClick={() => respondTreaty(tr.id, false)}
                          className="py-1.5 px-3 rounded-lg bg-[#141216] border border-rose-800/60 text-rose-400 text-xs font-semibold uppercase tracking-wider hover:bg-rose-950/60 transition-all cursor-pointer"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Pending Incoming Trades */}
            {pendingIncomingTrades.length > 0 && (
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#d4af37] block font-serif-heading">
                  Incoming Trade Treaties Requiring Ratification ({pendingIncomingTrades.length})
                </span>

                <div className="space-y-2">
                  {pendingIncomingTrades.map((tr) => (
                    <div key={tr.id} className="p-4 rounded-xl bg-[#0a0a0f] border border-[#c9a227]/40 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-slate-100 block">
                          Treaty from {tr.fromTeamName}
                        </span>
                        <div className="text-xs font-mono text-[#8b93a6]">
                          Offered: {JSON.stringify(tr.offered)} | Requested: {JSON.stringify(tr.requested)}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => respondTrade(tr.id, true)}
                          className="py-1.5 px-3 rounded-lg bg-[#1a1c2b] border border-[#c9a227] text-[#d4af37] text-xs font-bold uppercase tracking-wider hover:bg-[#23263a] transition-all cursor-pointer"
                        >
                          Ratify Treaty
                        </button>
                        <button
                          type="button"
                          onClick={() => respondTrade(tr.id, false)}
                          className="py-1.5 px-3 rounded-lg bg-[#141216] border border-rose-800/60 text-rose-400 text-xs font-semibold uppercase tracking-wider hover:bg-rose-950/60 transition-all cursor-pointer"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Propose Trade Treaty Form */}
            <div className="bg-[#0a0a0f] border border-[#232533] rounded-xl p-5 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#d4af37] block font-serif-heading">
                Propose Bilateral Treaty
              </span>

              <form onSubmit={handleCreateTrade} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#8b93a6] block mb-1">Partner Nation</label>
                  <select
                    value={tradeToTeamId}
                    onChange={(e) => setTradeToTeamId(e.target.value)}
                    className="w-full bg-[#12131c] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
                    required
                  >
                    <option value="">Select Delegation...</option>
                    {otherTeams.map(t => (
                      <option key={t.id} value={t.id}>{t.name} ({t.code})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#8b93a6] block mb-1">Offer Treasury ($B)</label>
                  <input
                    type="number"
                    value={offeredTreasury}
                    onChange={(e) => setOfferedTreasury(Number(e.target.value))}
                    min={0}
                    max={currentTeam.stats.treasury}
                    className="w-full bg-[#12131c] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-[#c9a227]"
                  />
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#8b93a6] block mb-1">Request Energy Units</label>
                  <input
                    type="number"
                    value={requestedEnergy}
                    onChange={(e) => setRequestedEnergy(Number(e.target.value))}
                    min={0}
                    max={50}
                    className="w-full bg-[#12131c] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-[#c9a227]"
                  />
                </div>

                <div className="sm:col-span-3 flex items-center gap-2 mt-2">
                   <input 
                      type="checkbox" 
                      id="isSupplyContract"
                      checked={isSupplyContract}
                      onChange={(e) => setIsSupplyContract(e.target.checked)}
                      className="rounded border-[#2e3144] bg-[#12131c] text-[#c9a227] focus:ring-[#c9a227]"
                   />
                   <label htmlFor="isSupplyContract" className="text-xs text-[#8b93a6]">
                      Propose as Continuous Supply Contract (amounts transferred per minute for 10m)
                   </label>
                </div>

                <div className="sm:col-span-3 pt-2">
                  <button
                    type="submit"
                    className="w-full sm:w-auto py-2 px-6 rounded-lg bg-[#181a28] border border-[#c9a227] text-[#d4af37] text-xs font-bold uppercase tracking-wider hover:bg-[#202336] transition-all cursor-pointer"
                  >
                    Dispatch Bilateral Treaty Proposal
                  </button>
                </div>
              </form>
            </div>

            {/* Propose Formal Treaty Form */}
            <div className="bg-[#0a0a0f] border border-[#232533] rounded-xl p-5 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 block font-serif-heading">
                Propose Formal Diplomatic Treaty
              </span>

              <form onSubmit={handleProposeTreaty} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#8b93a6] block mb-1">Partner Nation</label>
                  <select
                    value={treatyToTeamId}
                    onChange={(e) => setTreatyToTeamId(e.target.value)}
                    className="w-full bg-[#12131c] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                    required
                  >
                    <option value="">Select Delegation...</option>
                    {otherTeams.map(t => (
                      <option key={t.id} value={t.id}>{t.name} ({t.code})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#8b93a6] block mb-1">Treaty Type</label>
                  <select
                    value={treatyType}
                    onChange={(e) => setTreatyType(e.target.value)}
                    className="w-full bg-[#12131c] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                    required
                  >
                    <option value="ALLIANCE">🤝 Alliance</option>
                    <option value="NON_AGGRESSION">🕊️ Non-Aggression Pact</option>
                  </select>
                </div>

                <div className="sm:col-span-2 pt-2">
                  <button
                    type="submit"
                    className="w-full sm:w-auto py-2 px-6 rounded-lg bg-[#181a28] border border-indigo-500/50 text-indigo-300 text-xs font-bold uppercase tracking-wider hover:bg-indigo-900/30 transition-all cursor-pointer"
                  >
                    Dispatch Formal Treaty Proposal
                  </button>
                </div>
              </form>
            </div>

            {/* Declare Embargo Form */}
            <div className="bg-rose-950/20 border border-rose-900/30 rounded-xl p-5 space-y-4">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-400 block font-serif-heading">
                  Declare Unilateral Embargo
                </span>
                <p className="text-xs text-rose-400/70">Warning: Declaring an embargo will void all existing treaties and pending trades with the target nation immediately.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  id="embargoSelect"
                  className="w-full bg-[#12131c] border border-rose-900/50 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-rose-500"
                >
                  <option value="">Select Target Nation...</option>
                  {otherTeams.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.code})</option>
                  ))}
                </select>

                <div className="pt-0">
                  <button
                    type="button"
                    onClick={() => {
                      const select = document.getElementById('embargoSelect') as HTMLSelectElement;
                      if (select && select.value) handleDeclareEmbargo(select.value);
                    }}
                    className="w-full py-2 px-6 rounded-lg bg-[#181a28] border border-rose-500/50 text-rose-400 text-xs font-bold uppercase tracking-wider hover:bg-rose-900/30 transition-all cursor-pointer"
                  >
                    Enact Embargo
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 6: UN GLOBAL COUNCIL */}
      {activePmSection === 'COUNCIL' && (
        <div className="space-y-6">
          <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100 font-serif-heading tracking-wide">
                  United Nations Global Council
                </h3>
                <p className="text-xs text-[#8b93a6]">
                  Cast official sovereign votes on multilateral emergency resolutions and contribute to the Global Crisis Fund.
                </p>
              </div>
              <Globe2 className="w-5 h-5 text-[#c9a227]" />
            </div>

            {/* Global Fund Contribution Card */}
            <div className="bg-[#0a0a0f] border border-[#232533] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#d4af37] font-serif-heading">
                  Global Threat Mitigation Reserve
                </span>
                <span className="text-xs font-mono text-[#8b93a6]">Current Fund: ${gameState?.globalFund || 0}B</span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  value={contribTreasury}
                  onChange={(e) => setContribTreasury(Number(e.target.value))}
                  min={1}
                  max={currentTeam.stats.treasury}
                  className="bg-[#12131c] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 font-mono w-32 focus:outline-none focus:border-[#c9a227]"
                />
                <button
                  type="button"
                  onClick={handleContributeFund}
                  className="py-2 px-4 rounded-lg bg-[#181a28] border border-[#c9a227] text-[#d4af37] text-xs font-bold uppercase tracking-wider hover:bg-[#202336] transition-all cursor-pointer"
                >
                  Authorize Treasury Contribution
                </button>
              </div>
            </div>

            {/* Resolutions Voting */}
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#d4af37] block font-serif-heading">
                Active Multilateral Resolutions
              </span>

              {gameState?.resolutions && gameState.resolutions.length > 0 ? (
                gameState.resolutions.map((res) => {
                  const hasVotedFor = res.votesFor.includes(currentTeam.id);
                  const hasVotedAgainst = res.votesAgainst.includes(currentTeam.id);

                  return (
                    <div key={res.id} className="p-4 rounded-xl bg-[#0a0a0f] border border-[#232533] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-100 font-serif-heading">{res.title}</span>
                        <span className="text-[11px] font-mono text-[#c9a227]">
                          Threat Mitigation: -{res.threatReduction}%
                        </span>
                      </div>
                      <p className="text-xs text-[#8b93a6]">{res.description}</p>

                      <div className="flex items-center justify-between pt-2 border-t border-[#1e202f]">
                        <div className="text-xs font-mono text-[#8b93a6]">
                          Votes For: {res.votesFor.length} | Against: {res.votesAgainst.length}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => voteResolution(res.id, 'FOR')}
                            className={`py-1.5 px-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                              hasVotedFor
                                ? 'bg-emerald-950/80 border border-emerald-500 text-emerald-300'
                                : 'bg-[#151724] border border-[#2b2e40] text-slate-300 hover:border-emerald-500'
                            }`}
                          >
                            Vote In Favor
                          </button>
                          <button
                            type="button"
                            onClick={() => voteResolution(res.id, 'AGAINST')}
                            className={`py-1.5 px-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                              hasVotedAgainst
                                ? 'bg-rose-950/80 border border-rose-500 text-rose-300'
                                : 'bg-[#151724] border border-[#2b2e40] text-slate-300 hover:border-rose-500'
                            }`}
                          >
                            Vote Against
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-6 text-xs text-[#555b70]">
                  No formal resolutions currently open for voting.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 7: CABINET COMMS & DIPLOMATIC FREQUENCY */}
      {activePmSection === 'COMMS' && (
        <div className="space-y-6">
          <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100 font-serif-heading tracking-wide">
                  Sovereign Secure Communications Channel
                </h3>
                <p className="text-xs text-[#8b93a6]">
                  Encrypted frequency between the Prime Minister, ministerial portfolios, and foreign ambassadors.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setChatChannel('TEAM')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    chatChannel === 'TEAM'
                      ? 'bg-[#181a28] border border-[#c9a227] text-[#d4af37]'
                      : 'bg-[#0a0a0f] text-[#8b93a6] border border-[#232533]'
                  }`}
                >
                  Cabinet Only
                </button>
                <button
                  type="button"
                  onClick={() => setChatChannel('GLOBAL')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    chatChannel === 'GLOBAL'
                      ? 'bg-[#181a28] border border-[#c9a227] text-[#d4af37]'
                      : 'bg-[#0a0a0f] text-[#8b93a6] border border-[#232533]'
                  }`}
                >
                  Global Diplomatic
                </button>
              </div>
            </div>

            {/* Message Feed */}
            <div className="bg-[#0a0a0f] border border-[#232533] rounded-xl p-4 h-72 overflow-y-auto space-y-3">
              {chatMessages
                .filter(m => chatChannel === 'GLOBAL' ? m.channel === 'GLOBAL' : (m.teamId === currentTeam.id || m.channel === 'GLOBAL'))
                .map((msg) => (
                  <div key={msg.id} className="text-xs space-y-0.5">
                    <div className="flex items-center gap-2 font-mono text-[10px]">
                      <span className="text-[#c9a227] font-bold">{msg.playerName}</span>
                      <span className="text-[#555a6d]">[{ROLE_SHORT_LABELS[msg.playerRole as Role] || msg.playerRole}]</span>
                      <span className="text-[#44485c]">{new Date(msg.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className="text-slate-200 pl-2 border-l border-[#26283d] leading-relaxed">
                      {msg.content}
                    </p>
                  </div>
                ))}
            </div>

            {/* Send form */}
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={`Broadcast to ${chatChannel === 'TEAM' ? 'National Cabinet' : 'Global Summit'}...`}
                className="flex-1 bg-[#0a0a0f] border border-[#2e3144] rounded-xl px-4 py-2.5 text-xs text-slate-100 placeholder-[#555b70] focus:outline-none focus:border-[#c9a227]"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#181a28] border border-[#c9a227] text-[#d4af37] text-xs font-bold uppercase tracking-wider hover:bg-[#222538] transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* SECTION 8: AUCTIONS */}
      {activePmSection === 'AUCTIONS' && (
        <div className="bg-[#12131c] border border-[#232533] rounded-xl p-4 sm:p-6">
          <AuctionParticipationTab />
        </div>
      )}
    </div>
  );
};

// Error Boundary wrapper to catch crashes in PmConsoleView and show them instead of a black page
class PmErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; error: Error | null; errorInfo: ErrorInfo | null }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });
    console.error("PmConsoleView crashed:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 m-8 bg-red-950 border border-red-500 rounded-xl text-red-200 font-mono">
          <h2 className="text-2xl font-bold mb-4">PM Dashboard Crashed</h2>
          <p className="mb-4">The Prime Minister dashboard encountered a critical error. Please share this error trace with the developer:</p>
          <pre className="bg-black/50 p-4 rounded overflow-auto text-xs whitespace-pre-wrap">
            {this.state.error?.toString()}
            {"\n\n"}
            {this.state.errorInfo?.componentStack}
          </pre>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-red-800 hover:bg-red-700 rounded text-white font-bold"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export const PmConsoleViewWithBoundary: React.FC = () => (
  <PmErrorBoundary>
    <PmConsoleView />
  </PmErrorBoundary>
);
