import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore.js';
import { DEVELOPMENT_CATALOG } from '../../../shared/developmentCatalog.js';
import { GENERAL_CRISES_POOL, ZONAL_CRISES_POOL, WORLD_THREAT_CRISIS } from '../../data/crises.js';
import { 
  Stethoscope, 
  Cpu, 
  Send, 
  ShieldAlert, 
  Coins, 
  Radio, 
  Crown,
  Heart,
  Globe2,
  Sparkles,
  Gavel
} from 'lucide-react';
import {
  GameIconTechnology,
  GameIconHappiness,
  GameIconActionPoints,
} from '../icons/GameIcons.js';
import { BuildingConstructionQueue } from '../common/BuildingConstructionQueue.js';
import { ActionCardBuildingIndicator, ActionCardButton } from '../common/ActionCardBuildingIndicator.js';
import { STAT_LABELS, CountryStats } from '../../types.js';
import { AuctionParticipationTab } from '../common/AuctionParticipationTab.js';

export const MinisterHealthView: React.FC = () => {
  const { 
    currentUser, 
    getCurrentTeam, 
    gameState,
    spendAction, 
    respondCrisis, 
    contributeWorld, 
    chatMessages, 
    sendChatMessage, 
    teams 
  } = useGameStore();

  const currentTeam = getCurrentTeam();
  const [activeTab, setActiveTab] = useState<'ACTIONS' | 'CRISIS' | 'GLOBAL_THREAT' | 'CABINET' | 'AUCTIONS'>('AUCTIONS');
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const categories = ['ALL', 'Health', 'Technology', 'Housing', 'Governance'];

  // Scientific contribution state
  const [techContribution, setTechContribution] = useState(10);
  const [contribSuccess, setContribSuccess] = useState(false);

  // Chat message input
  const [chatInput, setChatInput] = useState('');

  if (!currentTeam) return null;

  const healthActions = DEVELOPMENT_ACTIONS.filter(
    (a) => a.role === 'HEALTH_ENVIRONMENT_MINISTER' || a.role === 'ANY'
  );

  const handleContributeTech = async (e: React.FormEvent) => {
    e.preventDefault();
    if (techContribution <= 0) return;
    const ok = await contributeWorld(0, techContribution, 0);
    if (ok) {
      setContribSuccess(true);
      setTimeout(() => setContribSuccess(false), 3000);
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
            <div className="w-12 h-12 rounded-xl bg-[#141b24] border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow-md">
              <Stethoscope className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-100 font-serif-heading tracking-wide">
                  Ministry of Health & Environment
                </h2>
                <span className="px-2 py-0.5 rounded bg-[#0a0a0f] border border-[#2e3144] text-[#d4af37] text-xs font-mono font-bold">
                  {currentTeam.name}
                </span>
              </div>
              <p className="text-xs text-[#8b93a6] mt-0.5">
                Presiding Minister: <span className="text-slate-200 font-semibold">{currentUser?.name}</span> • Portfolio: Biosafety, Ecology & Medical Infrastructure
              </p>
            </div>
          </div>

          {/* Ministry Metrics */}
          <div className="flex items-center gap-3">
            <div className="bg-[#0a0a0f] border border-[#232533] px-3.5 py-2 rounded-xl flex items-center gap-2.5">
              <GameIconTechnology className="w-6 h-6 shrink-0" />
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#555b70] block font-bold">Technology R&D</span>
                <span className="text-base font-bold font-mono text-cyan-400">
                  {currentTeam.stats.technology}/100
                </span>
              </div>
            </div>
            <div className="bg-[#0a0a0f] border border-[#232533] px-3.5 py-2 rounded-xl flex items-center gap-2.5">
              <GameIconHappiness className="w-6 h-6 shrink-0" />
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#555b70] block font-bold">Citizen Happiness</span>
                <span className={`text-base font-bold font-mono ${currentTeam.stats.happiness < 40 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {currentTeam.stats.happiness}%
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
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="bg-[#12131c] border border-[#232533] rounded-xl p-1.5 flex items-center gap-1.5 overflow-x-auto">
        {[
          { id: 'ACTIONS', label: 'Sector Directives (AP)', icon: GameIconActionPoints },
          { id: 'CRISIS', label: 'Cyber & Health Crises', icon: ShieldAlert, alert: !!currentTeam.activeCrisis && !currentTeam.activeCrisis.isResolved },
          { id: 'GLOBAL_THREAT', label: 'Planetary Scientific Defense', icon: Globe2 },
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
                Technological Innovation & Welfare Directives
              </h3>
              <p className="text-xs text-[#8b93a6]">
                Fund advanced medical laboratories, deploy telemetry cyber-defenses, and expand universal public healthcare networks.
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
                  if (a.role !== 'HEALTH_ENVIRONMENT_MINISTER' && a.role !== 'ANY') return false;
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
                      id={`tech_action_btn_${action.id}`}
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

      {/* TAB 2: CRISIS */}
      {activeTab === 'CRISIS' && (
        <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-100 font-serif-heading tracking-wide">
              Cyber Shocks & Epidemiological Threats
            </h3>
            <p className="text-xs text-[#8b93a6]">
              Deploy rapid cyber countermeasures and epidemic quarantine reserves to protect population and infrastructure.
            </p>
          </div>

          {currentTeam.activeCrisis ? (
            <div className="bg-[#0a0a0f] border border-[#c9a227]/40 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-base font-bold text-slate-100 font-serif-heading">
                  {currentTeam.activeCrisis.title}
                </span>
                <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-rose-950/60 text-rose-400 border border-rose-800">
                  {currentTeam.activeCrisis.isResolved ? 'RESOLVED' : 'UNRESOLVED SHOCK'}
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
                        Execute (${opt.costTreasury}B)
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 text-xs text-[#8b93a6]">
              All scientific telemetry stable. Digital networks and public health metrics functioning normally.
            </div>
          )}
        </div>
      )}

      {/* TAB 3: GLOBAL THREAT DEFENSE */}
      {activeTab === 'GLOBAL_THREAT' && (
        <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6 space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-100 font-serif-heading tracking-wide">
              Planetary Scientific Defense & Research Pooling
            </h3>
            <p className="text-xs text-[#8b93a6]">
              Channel national scientific R&D datasets directly into the Global Threat Research Grid to accelerate worldwide containment and lower the Planetary Threat Meter.
            </p>
          </div>

          <div className="bg-[#0a0a0f] border border-[#232533] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#d4af37]">
                Global Planetary Threat Index
              </span>
              <span className="text-sm font-bold font-mono text-rose-400">
                {gameState?.threatMeter || 75}%
              </span>
            </div>

            {contribSuccess && (
              <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-500 text-emerald-300 text-xs">
                Scientific telemetry successfully transferred to UN planetary defense grid. Threat lowered!
              </div>
            )}

            <form onSubmit={handleContributeTech} className="space-y-4 max-w-lg">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#8b93a6] block mb-1">
                  Allocate Technology Datasets (Current: {currentTeam.stats.technology})
                </label>
                <input
                  type="number"
                  value={techContribution}
                  onChange={(e) => setTechContribution(Number(e.target.value))}
                  min={5}
                  max={currentTeam.stats.technology - 10}
                  className="w-full bg-[#12131c] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-[#c9a227]"
                />
              </div>

              <button
                type="submit"
                className="py-2.5 px-6 rounded-lg bg-[#181a28] border border-[#c9a227] text-[#d4af37] text-xs font-bold uppercase tracking-wider hover:bg-[#222538] transition-all cursor-pointer"
              >
                Transmit Scientific Datasets
              </button>
            </form>
          </div>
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
              placeholder="Report tech and healthcare status to Prime Minister..."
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
