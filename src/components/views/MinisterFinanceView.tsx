import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore.js';
import { DEVELOPMENT_CATALOG } from '../../../shared/developmentCatalog.js';
import { GENERAL_CRISES_POOL, ZONAL_CRISES_POOL, WORLD_THREAT_CRISIS } from '../../data/crises.js';
import { 
  Wheat, 
  Droplets, 
  Send, 
  ShieldAlert, 
  Coins, 
  Radio, 
  HeartHandshake, 
  Sparkles,
  Crown,
  Gavel
} from 'lucide-react';
import { 
  GameIconFood, 
  GameIconTreasury, 
  GameIconActionPoints 
} from '../icons/GameIcons.js';
import { BuildingConstructionQueue } from '../common/BuildingConstructionQueue.js';
import { ActionCardBuildingIndicator, ActionCardButton } from '../common/ActionCardBuildingIndicator.js';
import { STAT_LABELS, CountryStats } from '../../types.js';
import { AuctionParticipationTab } from '../common/AuctionParticipationTab.js';

export const MinisterFinanceView: React.FC = () => {
  const { 
    currentUser, 
    getCurrentTeam, 
    spendAction, 
    respondCrisis, 
    sendAid, 
    chatMessages, 
    sendChatMessage, 
    teams 
  } = useGameStore();

  const currentTeam = getCurrentTeam();
  const [activeTab, setActiveTab] = useState<'ACTIONS' | 'CRISIS' | 'AID' | 'CABINET' | 'AUCTIONS'>('AUCTIONS');
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const categories = ['ALL', 'Finance', 'Governance', 'Diplomacy', 'Policy'];

  // Aid form state
  const [aidToTeamId, setAidToTeamId] = useState('');
  const [aidAmount, setAidAmount] = useState(15);
  const [aidSentSuccess, setAidSentSuccess] = useState(false);

  // Chat message input
  const [chatInput, setChatInput] = useState('');

  if (!currentTeam) return null;

  const otherTeams = teams.filter((t) => t.id !== currentTeam.id);
  const financeActions = DEVELOPMENT_ACTIONS.filter(
    (a) => a.role === 'FINANCE_MINISTER' || a.role === 'ANY'
  );

  const handleSendAid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aidToTeamId || aidAmount <= 0) return;
    const ok = await sendAid(aidToTeamId, 'food', aidAmount);
    if (ok) {
      setAidSentSuccess(true);
      setTimeout(() => setAidSentSuccess(false), 3000);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    await sendChatMessage(chatInput.trim(), 'TEAM');
    setChatInput('');
  };

  return (
    <div className="space-y-6">
      {/* Portfolio Header Bar */}
      <div className="bg-[#12131c] border border-[#c9a227]/30 rounded-2xl p-5 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#c9a227] to-transparent" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#181d19] border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-md">
              <Coins className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-100 font-serif-heading tracking-wide">
                  Ministry of Finance & Treasury
                </h2>
                <span className="px-2 py-0.5 rounded bg-[#0a0a0f] border border-[#2e3144] text-[#d4af37] text-xs font-mono font-bold">
                  {currentTeam.name}
                </span>
              </div>
              <p className="text-xs text-[#8b93a6] mt-0.5">
                Presiding Minister: <span className="text-slate-200 font-semibold">{currentUser?.name}</span> • Portfolio: Budget, Taxation, and Economic Development
              </p>
            </div>
          </div>

          {/* Ministry Metrics */}
          <div className="flex items-center gap-3">
            <div className="bg-[#0a0a0f] border border-[#232533] px-3.5 py-2 rounded-xl flex items-center gap-2.5">
              <GameIconFood className="w-6 h-6 shrink-0" />
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#555b70] block font-bold">Food Reserves</span>
                <span className={`text-base font-bold font-mono ${currentTeam.stats.food < 40 ? 'text-rose-400' : 'text-lime-400'}`}>
                  {currentTeam.stats.food}/100
                </span>
              </div>
            </div>
            <div className="bg-[#0a0a0f] border border-[#232533] px-3.5 py-2 rounded-xl flex items-center gap-2.5">
              <GameIconActionPoints className="w-6 h-6 shrink-0" />
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#555b70] block font-bold">Action Points</span>
                <span className="text-base font-bold text-[#c9a227] font-mono">{currentTeam.actionPoints} AP</span>
              </div>
            </div>
            <div className="bg-[#0a0a0f] border border-[#232533] px-3.5 py-2 rounded-xl flex items-center gap-2.5">
              <GameIconTreasury className="w-6 h-6 shrink-0" />
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#555b70] block font-bold">Treasury</span>
                <span className="text-base font-bold text-[#d4af37] font-mono">${currentTeam.stats.treasury}B</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="bg-[#12131c] border border-[#232533] rounded-xl p-1.5 flex items-center gap-1.5 overflow-x-auto">
        {[
          { id: 'ACTIONS', label: 'Sector Directives (AP)', icon: GameIconActionPoints },
          { id: 'CRISIS', label: 'Agricultural Shocks', icon: ShieldAlert, alert: !!currentTeam.activeCrisis && !currentTeam.activeCrisis.isResolved },
          { id: 'AID', label: 'Emergency Food Aid Dispatch', icon: HeartHandshake },
          { id: 'AUCTIONS', label: 'World Bank Auctions', icon: Gavel },
          { id: 'CABINET', label: 'Cabinet Hotline to PM', icon: Crown },
        ].map(({ id, label, icon: Icon, alert }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id as any)}
            className={`flex-1 min-w-[140px] py-2.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === id
                ? 'bg-[#1b1e2c] text-[#d4af37] border border-[#c9a227]/40 shadow-sm'
                : 'text-[#8b93a6] hover:text-slate-200 hover:bg-[#151622]'
            }`}
          >
            <Icon className={`w-3.5 h-3.5 ${activeTab === id ? 'text-[#c9a227]' : 'text-[#555a6d]'}`} />
            <span className="font-serif-heading tracking-wider truncate">{label}</span>
            {alert && <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />}
          </button>
        ))}
      </div>

      {/* TAB 1: SECTOR DIRECTIVES */}
      {activeTab === 'ACTIONS' && (
        <div className="space-y-6">
          <BuildingConstructionQueue />

          <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-5">
            <div>
              <h3 className="text-base font-bold text-slate-100 font-serif-heading tracking-wide">
                Agricultural Development Directives
              </h3>
              <p className="text-xs text-[#8b93a6]">
                Modernize irrigation aquifers, expand national grain silos, and implement drought-resilient seed technologies.
              </p>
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
                  if (a.role !== 'FINANCE_MINISTER' && a.role !== 'ANY') return false;
                  // Category filter
                  if (activeCategory !== 'ALL' && a.category !== activeCategory) return false;
                  
                  // Prerequisite checks for visibility
                  if (a.prerequisites) {
                      if (a.prerequisites.minDevLevel && (currentTeam.developmentLevel || 1) < a.prerequisites.minDevLevel) return false;
                      if (a.prerequisites.requiredActionIds) {
                          const missing = a.prerequisites.requiredActionIds.filter(id => !currentTeam.completedActionIds?.includes(id));
                          if (missing.length > 0) return false;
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
                      isApplied ? 'bg-[#0d0e15] border-[#1f212f] opacity-60' : 'bg-[#0a0a0f] border-[#232533]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-100 font-serif-heading">{action.title}</span>
                        <span className="text-xs font-mono text-[#c9a227]">{action.costAp} AP</span>
                      </div>

                      {/* Construction and cooldown timer status */}
                      <ActionCardBuildingIndicator actionId={action.id} />

                      <p className="text-xs text-[#8b93a6] mt-2">{action.description}</p>
                      <div className="mt-2.5 flex flex-wrap gap-2 text-[11px]">
                        {action.statEffects && Object.entries(action.statEffects).map(([k, v]) => (
                          <span key={k} className="px-2 py-0.5 rounded bg-[#141624] text-emerald-400 font-mono">
                            +{v} {STAT_LABELS[k as keyof CountryStats] || k}
                          </span>
                        ))}
                      </div>
                    </div>

                    <ActionCardButton
                      id={`agri_action_btn_${action.id}`}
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

      {/* TAB 2: AGRICULTURAL CRISIS */}
      {activeTab === 'CRISIS' && (
        <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-100 font-serif-heading tracking-wide">
              Agricultural Shocks & Food System Crises
            </h3>
            <p className="text-xs text-[#8b93a6]">
              Deploy emergency agronomic protocols to combat crop blights, aquifer depletion, and rural famine.
            </p>
          </div>

          {currentTeam.activeCrisis ? (
            <div className="bg-[#0a0a0f] border border-[#c9a227]/40 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-base font-bold text-slate-100 font-serif-heading">
                  {currentTeam.activeCrisis.title}
                </span>
                <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-rose-950/60 text-rose-400 border border-rose-800">
                  {currentTeam.activeCrisis.isResolved ? 'CONTAINED' : 'UNCONTAINED'}
                </span>
              </div>
              <p className="text-xs text-[#8b93a6] leading-relaxed">{currentTeam.activeCrisis.briefing}</p>

              {!currentTeam.activeCrisis.isResolved && (
                <div className="space-y-3 pt-3 border-t border-[#1e202f]">
                  {[...GENERAL_CRISES_POOL, ...ZONAL_CRISES_POOL, WORLD_THREAT_CRISIS].find(c => c.id === currentTeam.activeCrisis?.crisisId)?.responseOptions.map((opt) => (
                    <div key={opt.id} className="p-3.5 rounded-lg bg-[#141624] border border-[#232538] flex items-center justify-between gap-3">
                      <div>
                        <span className="text-xs font-bold text-slate-200 block">{opt.title}</span>
                        <p className="text-[11px] text-[#8b93a6]">{opt.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => respondCrisis(currentTeam.activeCrisis!.crisisId, opt.id)}
                        className="py-1.5 px-4 rounded-lg bg-[#1c1f30] border border-[#c9a227] text-[#d4af37] text-xs font-bold uppercase tracking-wider hover:bg-[#252a42] transition-all cursor-pointer whitespace-nowrap"
                      >
                        Authorize (${opt.costTreasury}B)
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 text-xs text-[#8b93a6]">
              All agricultural indicators stable. No active grain or water emergencies reported.
            </div>
          )}
        </div>
      )}

      {/* TAB 3: FOOD AID DISPATCH */}
      {activeTab === 'AID' && (
        <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-100 font-serif-heading tracking-wide">
              International Food Aid Dispatch
            </h3>
            <p className="text-xs text-[#8b93a6]">
              Transfer emergency grain and food shipments to regional allies suffering from catastrophic supply failure.
            </p>
          </div>

          {aidSentSuccess && (
            <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-500 text-emerald-300 text-xs">
              Emergency food aid shipment successfully dispatched.
            </div>
          )}

          <form onSubmit={handleSendAid} className="bg-[#0a0a0f] border border-[#232533] rounded-xl p-5 space-y-4 max-w-lg">
            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#8b93a6] block mb-1">Recipient Nation</label>
              <select
                value={aidToTeamId}
                onChange={(e) => setAidToTeamId(e.target.value)}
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
              <label className="text-[11px] uppercase tracking-wider text-[#8b93a6] block mb-1">Food Units to Dispatch</label>
              <input
                type="number"
                value={aidAmount}
                onChange={(e) => setAidAmount(Number(e.target.value))}
                min={5}
                max={currentTeam.stats.food - 10}
                className="w-full bg-[#12131c] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-[#c9a227]"
              />
              <span className="text-[10px] text-[#555b70] mt-1 block">Maximum dispatch capacity retains 10 food units for domestic security.</span>
            </div>

            <button
              type="submit"
              className="py-2.5 px-6 rounded-lg bg-[#181a28] border border-[#c9a227] text-[#d4af37] text-xs font-bold uppercase tracking-wider hover:bg-[#222538] transition-all cursor-pointer"
            >
              Dispatch Food Relief Convoy
            </button>
          </form>
        </div>
      )}

      {/* TAB 4: CABINET HOTLINE */}
      {activeTab === 'CABINET' && (
        <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-100 font-serif-heading tracking-wide">
            National Cabinet Communications
          </h3>
          <div className="bg-[#0a0a0f] border border-[#232533] rounded-xl p-4 h-64 overflow-y-auto space-y-2">
            {chatMessages
              .filter(m => m.teamId === currentTeam.id || m.channel === 'GLOBAL')
              .map((msg) => (
                <div key={msg.id} className="text-xs">
                  <span className="text-[#c9a227] font-bold">{msg.playerName}: </span>
                  <span className="text-slate-200">{msg.content}</span>
                </div>
              ))}
          </div>

          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Report agricultural situation to Prime Minister..."
              className="flex-1 bg-[#0a0a0f] border border-[#2e3144] rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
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
      )}
      {/* TAB 5: AUCTIONS */}
      {activeTab === 'AUCTIONS' && (
        <div className="bg-[#12131c] border border-[#232533] rounded-xl p-4 sm:p-6">
          <AuctionParticipationTab />
        </div>
      )}
    </div>
  );
};
