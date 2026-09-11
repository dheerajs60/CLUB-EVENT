import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore.js';
import { TrendingUp, Clock, Gavel, CheckCircle, PlusCircle } from 'lucide-react';

export const AuctionParticipationTab: React.FC = () => {
  const { gameState, currentUser, teams } = useGameStore();
  const [bidInputs, setBidInputs] = useState<Record<string, number>>({});
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: '',
    startingBid: 10,
    resourceType: 'energy',
    resourceAmount: 100,
  });

  const activeAuctions = (gameState?.auctions || []).filter(a => !a.isResolved);
  const myTeam = teams.find(t => t.id === currentUser?.teamId);

  const handleBid = async (auctionId: string, currentBid: number) => {
    if (!currentUser?.teamId) return;
    const bidAmount = bidInputs[auctionId] || (currentBid + 1);
    
    try {
      const res = await fetch('/api/diplomacy/auction/bid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamId: currentUser.teamId,
          auctionId,
          bidAmount
        })
      });
      const data = await res.json();
      if (!data.success) {
        alert(data.error);
      } else {
        setBidInputs({ ...bidInputs, [auctionId]: 0 }); // reset
      }
    } catch (err) {
      console.error('Failed to bid', err);
    }
  };

  const formatTimeRemaining = (endsAt: number) => {
    const diff = Math.max(0, endsAt - Date.now());
    const m = Math.floor(diff / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return `${m}m ${s}s`;
  };

  const handleCreateAuction = async () => {
    if (!currentUser?.teamId) return;
    try {
      const res = await fetch('/api/diplomacy/auction/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamId: currentUser.teamId,
          title: createForm.title,
          startingBid: createForm.startingBid,
          durationMinutes: 5,
          rewardResources: { [createForm.resourceType]: createForm.resourceAmount }
        })
      });
      const data = await res.json();
      if (!data.success) {
        alert(data.error);
      } else {
        setShowCreate(false);
        setCreateForm({ title: '', startingBid: 10, resourceType: 'energy', resourceAmount: 100 });
      }
    } catch (err) {
      console.error('Failed to create auction', err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Gavel className="w-5 h-5 text-[#c9a227]" />
            <h3 className="text-base font-bold text-slate-100 font-serif-heading">World Bank Strategic Auctions</h3>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowCreate(!showCreate)}
              className="px-3 py-1.5 rounded-lg bg-[#c9a227]/10 hover:bg-[#c9a227]/20 border border-[#c9a227]/30 text-[#d4af37] text-xs font-bold uppercase transition-all flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4" />
              Put Item on Auction
            </button>
            <div className="text-right">
              <div className="text-[10px] text-[#8b93a6] uppercase tracking-widest">Available Treasury</div>
              <div className="text-[#c9a227] font-bold font-mono">
                ${myTeam?.stats.treasury || 0}B
              </div>
            </div>
          </div>
        </div>

        {showCreate && (
          <div className="bg-[#0a0a0f] border border-[#2e3144] rounded-xl p-5 mb-6 space-y-4">
            <h4 className="text-sm font-bold text-slate-100">Create New Auction</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] text-[#8b93a6] uppercase mb-1">Title</label>
                <input
                  type="text"
                  value={createForm.title}
                  onChange={e => setCreateForm({ ...createForm, title: e.target.value })}
                  placeholder="e.g. Emergency Energy Reserves"
                  className="w-full bg-[#12131c] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#8b93a6] uppercase mb-1">Starting Bid ($B)</label>
                <input
                  type="number"
                  value={createForm.startingBid}
                  onChange={e => setCreateForm({ ...createForm, startingBid: Number(e.target.value) })}
                  className="w-full bg-[#12131c] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#8b93a6] uppercase mb-1">Resource Type</label>
                <select
                  value={createForm.resourceType}
                  onChange={e => setCreateForm({ ...createForm, resourceType: e.target.value })}
                  className="w-full bg-[#12131c] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
                >
                  <option value="energy">Energy</option>
                  <option value="food">Food</option>
                  <option value="water">Water</option>
                  <option value="technology">Technology</option>
                  <option value="industry">Industry</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-[#8b93a6] uppercase mb-1">Amount</label>
                <input
                  type="number"
                  value={createForm.resourceAmount}
                  onChange={e => setCreateForm({ ...createForm, resourceAmount: Number(e.target.value) })}
                  className="w-full bg-[#12131c] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
                />
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={handleCreateAuction}
                disabled={!createForm.title}
                className="px-4 py-2 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/60 text-emerald-300 text-xs font-bold uppercase transition-all disabled:opacity-50"
              >
                Submit Auction
              </button>
            </div>
          </div>
        )}

        {activeAuctions.length === 0 ? (
          <div className="text-center py-12 text-[#555a6d] text-xs font-mono border border-dashed border-[#232533] rounded-xl bg-[#0a0a0f]">
            No auctions currently active.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeAuctions.map(auc => {
              const isWinning = auc.highestBidderId === currentUser?.teamId;
              const minNextBid = auc.highestBid + 1;
              const currentInput = bidInputs[auc.id] || minNextBid;

              return (
                <div key={auc.id} className={`bg-[#0a0a0f] border ${isWinning ? 'border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.15)]' : 'border-[#2e3144]'} rounded-xl p-5 space-y-4`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-bold text-slate-100">{auc.title}</h4>
                      <p className="text-[11px] text-[#8b93a6] mt-1">{auc.description || 'Strategic asset bundle'}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-[#161826] border border-[#c9a227]/40 text-[#d4af37] text-[10px] font-mono">
                      {auc.category}
                    </span>
                  </div>

                  <div className="bg-[#12131c] rounded-lg p-3 space-y-2 border border-[#232533]">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#8b93a6]">Highest Bid:</span>
                      <span className="text-emerald-400 font-bold">${auc.highestBid}B</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-[#8b93a6]">Leading:</span>
                      <span className={isWinning ? 'text-emerald-400 font-bold' : 'text-slate-300'}>
                        {auc.highestBidderName || 'None'} {isWinning && '(You)'}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs pt-2 border-t border-[#1e202f]">
                      <span className="text-[#c9a227] flex items-center gap-1"><Clock className="w-3 h-3"/> Time Remaining</span>
                      <span className="font-mono text-[#d4af37]">{formatTimeRemaining(auc.endsAt)}</span>
                    </div>
                  </div>

                  {!isWinning ? (
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min={minNextBid}
                        value={currentInput}
                        onChange={e => setBidInputs({ ...bidInputs, [auc.id]: Number(e.target.value) })}
                        className="w-1/2 bg-[#12131c] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
                      />
                      <button
                        onClick={() => handleBid(auc.id, auc.highestBid)}
                        className="w-1/2 py-2 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/60 text-emerald-300 text-xs font-bold uppercase transition-all flex items-center justify-center gap-2"
                      >
                        <TrendingUp className="w-4 h-4" /> Place Bid
                      </button>
                    </div>
                  ) : (
                    <div className="py-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase flex items-center justify-center gap-2">
                      <CheckCircle className="w-4 h-4" /> Leading Bidder
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
