import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { INITIAL_ZONES } from '../data/teams.js';
import { CountryStats } from '../types.js';
import { 
  Globe2, 
  ArrowLeftRight, 
  HeartHandshake, 
  AlertTriangle, 
  Check, 
  X, 
  Send, 
  ShieldCheck, 
  Layers,
  MessageSquare
} from 'lucide-react';

export const ZonalCrisisView: React.FC = () => {
  const {
    currentUser,
    getCurrentTeam,
    teams,
    trades,
    createTrade,
    respondTrade,
    sendAid,
    gameState,
    sendChatMessage,
    chatMessages,
  } = useGameStore();

  const myTeam = getCurrentTeam();

  // Trade form state
  const [targetTeamId, setTargetTeamId] = useState('');
  const [offeredStat, setOfferedStat] = useState<keyof CountryStats>('food');
  const [offeredAmount, setOfferedAmount] = useState(15);
  const [requestedStat, setRequestedStat] = useState<keyof CountryStats>('energy');
  const [requestedAmount, setRequestedAmount] = useState(15);
  const [tradeError, setTradeError] = useState('');
  const [tradeSuccess, setTradeSuccess] = useState('');

  // Aid form state
  const [aidTeamId, setAidTeamId] = useState('');
  const [aidStat, setAidStat] = useState<keyof CountryStats>('food');
  const [aidAmount, setAidAmount] = useState(10);
  const [aidSuccess, setAidSuccess] = useState('');

  // Local negotiation chat
  const [chatInput, setChatInput] = useState('');

  if (!myTeam || !currentUser) return null;

  const otherTeams = teams.filter((t) => t.id !== myTeam.id);
  const myIncomingTrades = trades.filter((t) => t.toTeamId === myTeam.id && t.status === 'PENDING');
  const myOutgoingTrades = trades.filter((t) => t.fromTeamId === myTeam.id);

  const handleProposeTrade = async (e: React.FormEvent) => {
    e.preventDefault();
    setTradeError('');
    setTradeSuccess('');

    if (!targetTeamId) {
      setTradeError('Please select a partner nation.');
      return;
    }

    if (myTeam.stats[offeredStat] < offeredAmount) {
      setTradeError(`Your nation has only ${myTeam.stats[offeredStat]} ${offeredStat} available.`);
      return;
    }

    const offered = { [offeredStat]: offeredAmount };
    const requested = { [requestedStat]: requestedAmount };

    const ok = await createTrade(targetTeamId, offered, requested);
    if (ok) {
      setTradeSuccess('Trade proposal successfully submitted to diplomatic envoys.');
      setTimeout(() => setTradeSuccess(''), 4000);
    } else {
      setTradeError('Failed to dispatch trade proposal.');
    }
  };

  const handleSendAid = async (e: React.FormEvent) => {
    e.preventDefault();
    setAidSuccess('');

    if (!aidTeamId) return;
    if (myTeam.stats[aidStat] < aidAmount) return;

    const ok = await sendAid(aidTeamId, aidStat, aidAmount);
    if (ok) {
      setAidSuccess('Humanitarian relief convoy dispatched!');
      setTimeout(() => setAidSuccess(''), 4000);
    }
  };

  const handleSendNegotiationChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    await sendChatMessage(chatInput.trim(), 'ZONE');
    setChatInput('');
  };

  return (
    <div className="space-y-6">
      {/* 1. Zonal Architecture Map / Styled Boxes */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Globe2 className="w-4 h-4 text-cyan-400" />
            Geopolitical Zones & Zonal Crisis Impact Map
          </h3>
          <span className="text-xs text-slate-400">2-3 Multilateral Zonal Coalitions</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {INITIAL_ZONES.map((zone) => {
            const zoneTeams = teams.filter((t) => t.zoneId === zone.id);
            const zonalCrisis = gameState?.activeZonalCrises[zone.id];
            const isHit = !!zonalCrisis;
            const isMyZone = myTeam.zoneId === zone.id;

            return (
              <div
                key={zone.id}
                className={`rounded-2xl border p-4 transition-all ${
                  isMyZone ? 'ring-2 ring-cyan-400' : ''
                } ${
                  isHit
                    ? 'bg-rose-950/30 border-rose-800/80'
                    : 'bg-slate-900/80 border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 block">
                      {isMyZone ? 'Your Geographic Zone' : 'Foreign Zone'}
                    </span>
                    <h4 className="text-sm font-bold text-white">{zone.name}</h4>
                  </div>
                  {isHit ? (
                    <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800 animate-pulse">
                      <AlertTriangle className="w-3 h-3" /> Zonal Crisis
                    </span>
                  ) : (
                    <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                      <ShieldCheck className="w-3 h-3" /> Stable
                    </span>
                  )}
                </div>

                {isHit && (
                  <div className="mb-3 p-2.5 rounded-xl bg-rose-950/60 border border-rose-900/80 text-xs text-rose-200">
                    <strong className="block text-rose-300 font-bold truncate">
                      {zonalCrisis.title}
                    </strong>
                    <p className="text-[11px] text-rose-200/80 line-clamp-2 mt-0.5">
                      {zonalCrisis.briefing}
                    </p>
                  </div>
                )}

                {/* Nations list */}
                <div className="space-y-1.5 pt-2 border-t border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Member Nations:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {zoneTeams.map((t) => (
                      <span
                        key={t.id}
                        className={`text-xs px-2 py-0.5 rounded-lg border font-mono ${
                          t.id === myTeam.id
                            ? 'bg-cyan-500 text-slate-950 font-bold border-cyan-400'
                            : 'bg-slate-950 text-slate-300 border-slate-800'
                        }`}
                      >
                        {t.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Bilateral Structured Trade & Humanitarian Aid Desk */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Propose Trade + Send Aid */}
        <div className="lg:col-span-7 space-y-6">
          {/* Structured Trade Proposal Form */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-cyan-950 border border-cyan-500/40 text-cyan-400">
                  <ArrowLeftRight className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Draft Bilateral Trade Treaty</h4>
                  <p className="text-xs text-slate-400">Structured Resource Exchange (Give X, Get Y)</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleProposeTrade} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Target Partner Nation
                </label>
                <select
                  value={targetTeamId}
                  onChange={(e) => setTargetTeamId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  required
                >
                  <option value="">-- Choose Sovereign Partner --</option>
                  {otherTeams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.zoneName.split(':')[0]}) — Food: {t.stats.food}, Energy: {t.stats.energy}, Tech: {t.stats.technology}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Offered */}
                <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800">
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block mb-2">
                    We Offer (Will Be Transferred):
                  </span>
                  <div className="space-y-2">
                    <select
                      value={offeredStat}
                      onChange={(e) => setOfferedStat(e.target.value as keyof CountryStats)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                    >
                      <option value="food">Food Security (Have: {myTeam.stats.food})</option>
                      <option value="energy">Energy Reserves (Have: {myTeam.stats.energy})</option>
                      <option value="technology">Technology Patents (Have: {myTeam.stats.technology})</option>
                      <option value="infrastructure">Infrastructure Material (Have: {myTeam.stats.infrastructure})</option>
                      <option value="treasury">Treasury Funds (Have: ${myTeam.stats.treasury}B)</option>
                    </select>

                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={100}
                        value={offeredAmount}
                        onChange={(e) => setOfferedAmount(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                      />
                      <span className="text-xs text-slate-400 shrink-0">Units</span>
                    </div>
                  </div>
                </div>

                {/* Requested */}
                <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800">
                  <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block mb-2">
                    We Demand (In Return):
                  </span>
                  <div className="space-y-2">
                    <select
                      value={requestedStat}
                      onChange={(e) => setRequestedStat(e.target.value as keyof CountryStats)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                    >
                      <option value="energy">Energy Reserves</option>
                      <option value="food">Food Security</option>
                      <option value="technology">Technology Patents</option>
                      <option value="infrastructure">Infrastructure Material</option>
                      <option value="treasury">Treasury Funds ($B)</option>
                    </select>

                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={100}
                        value={requestedAmount}
                        onChange={(e) => setRequestedAmount(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                      />
                      <span className="text-xs text-slate-400 shrink-0">Units</span>
                    </div>
                  </div>
                </div>
              </div>

              {tradeError && (
                <div className="p-2.5 rounded-lg bg-rose-950/80 border border-rose-800 text-rose-300 text-xs">
                  {tradeError}
                </div>
              )}
              {tradeSuccess && (
                <div className="p-2.5 rounded-lg bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs">
                  {tradeSuccess}
                </div>
              )}

              <button
                type="submit"
                id="submit_trade_proposal_btn"
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-950 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                Dispatch Formal Trade Proposal
              </button>
            </form>
          </div>

          {/* Send Emergency Humanitarian Aid */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800 mb-4">
              <div className="p-2 rounded-lg bg-rose-950 border border-rose-500/40 text-rose-400">
                <HeartHandshake className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Emergency Humanitarian Aid Dispatch</h4>
                <p className="text-xs text-slate-400">
                  Transfer resources to devastated allies. Boosts diplomatic score & national happiness.
                </p>
              </div>
            </div>

            <form onSubmit={handleSendAid} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  Recipient Nation
                </label>
                <select
                  value={aidTeamId}
                  onChange={(e) => setAidTeamId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white"
                  required
                >
                  <option value="">-- Select Recipient --</option>
                  {otherTeams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.zoneName.split(':')[0]})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  Aid Resource
                </label>
                <select
                  value={aidStat}
                  onChange={(e) => setAidStat(e.target.value as keyof CountryStats)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white"
                >
                  <option value="food">Food Security</option>
                  <option value="energy">Energy Supplies</option>
                  <option value="treasury">Treasury ($B)</option>
                  <option value="infrastructure">Infrastructure</option>
                </select>
              </div>

              <div>
                <button
                  type="submit"
                  id="dispatch_aid_btn"
                  disabled={!aidTeamId}
                  className="w-full py-2 px-3 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition-all disabled:opacity-50 cursor-pointer"
                >
                  Dispatch Aid ({aidAmount})
                </button>
              </div>
            </form>

            {aidSuccess && (
              <div className="mt-3 p-2 rounded-lg bg-emerald-950 border border-emerald-800 text-emerald-300 text-xs">
                {aidSuccess}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Incoming Trades & Negotiation Chat */}
        <div className="lg:col-span-5 space-y-6">
          {/* Incoming Trade Offers Queue */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
              <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                <ArrowLeftRight className="w-4 h-4 text-amber-400" />
                Incoming Trade Treaties ({myIncomingTrades.length})
              </h4>
            </div>

            {myIncomingTrades.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-500">
                No pending bilateral offers awaiting your cabinet's ratification.
              </div>
            ) : (
              <div className="space-y-3">
                {myIncomingTrades.map((trade) => (
                  <div
                    key={trade.id}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-sm">{trade.fromTeamName}</span>
                      <span className="text-[10px] text-amber-400 font-mono">Awaiting Decision</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-900/60 p-2 rounded-lg">
                      <div>
                        <span className="text-slate-400 block text-[10px]">They Give Us:</span>
                        {Object.entries(trade.offered).map(([k, v]) => (
                          <span key={k} className="font-bold text-emerald-400 block font-mono">
                            +{v} {k.toUpperCase()}
                          </span>
                        ))}
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">They Require:</span>
                        {Object.entries(trade.requested).map(([k, v]) => (
                          <span key={k} className="font-bold text-rose-400 block font-mono">
                            -{v} {k.toUpperCase()}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => respondTrade(trade.id, true)}
                        className="flex-1 py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3 h-3" /> Ratify Treaty
                      </button>
                      <button
                        type="button"
                        onClick={() => respondTrade(trade.id, false)}
                        className="py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-rose-950 hover:text-rose-300 text-slate-400 font-medium text-xs flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <X className="w-3 h-3" /> Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Diplomatic Negotiation Channel */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col h-[340px]">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2">
              <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-cyan-400" />
                Zonal Diplomatic Channel
              </h4>
              <span className="text-[10px] text-cyan-300 font-mono">{myTeam.zoneName.split(':')[0]}</span>
            </div>

            {/* Chat message feed */}
            <div className="flex-1 overflow-y-auto space-y-2 p-1 text-xs">
              {chatMessages.filter((m) => m.channel === 'ZONE' || m.channel === 'GLOBAL').slice(-8).map((m) => (
                <div key={m.id} className="p-2 rounded-lg bg-slate-950/80 border border-slate-800/80">
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mb-0.5">
                    <span className="font-bold text-cyan-300">{m.teamName} ({m.playerName})</span>
                    <span className="font-mono">{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <p className="text-slate-200">{m.content}</p>
                </div>
              ))}
            </div>

            {/* Input */}
            <form onSubmit={handleSendNegotiationChat} className="pt-2 border-t border-slate-800 flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Propose terms or request aid..."
                className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
              />
              <button
                type="submit"
                className="p-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
