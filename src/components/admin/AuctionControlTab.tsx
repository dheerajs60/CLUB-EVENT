import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore.js';
import { Gavel, Plus, Clock, TrendingUp } from 'lucide-react';

export const AuctionControlTab: React.FC = () => {
  const { gameState, gmResolveAuction } = useGameStore();
  const [title, setTitle] = useState('');
  const [startingBid, setStartingBid] = useState(10);
  const [durationMinutes, setDurationMinutes] = useState(10);

  const handleCreateAuction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    try {
      await fetch('/api/gm/auction/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          startingBid,
          durationMinutes,
          rewardStats: { gdp: 5, actionPoints: 2 }, // Simple reward for MVP
        }),
      });
      setTitle('');
    } catch (err) {
      console.error('Failed to create auction', err);
    }
  };

  const formatTimeRemaining = (endsAt: number) => {
    const diff = Math.max(0, endsAt - Date.now());
    const m = Math.floor(diff / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return `${m}m ${s}s`;
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <Gavel className="w-5 h-5 text-[#c9a227]" />
            <h3 className="text-base font-bold text-slate-100 font-serif-heading">Create New World Bank Auction</h3>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-[#8b93a6] uppercase tracking-widest">World Bank Treasury</div>
            <div className="text-emerald-400 font-bold font-mono text-lg">
              ${gameState?.adminBank?.toLocaleString() || 0}B
            </div>
          </div>
        </div>
        
        <form onSubmit={handleCreateAuction} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="md:col-span-2">
            <label className="text-[11px] uppercase tracking-wider text-[#8b93a6] block mb-1">Asset Title</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="E.g. Experimental Submarine Tech"
              className="w-full bg-[#0a0a0f] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
              required
            />
          </div>
          <div>
            <label className="text-[11px] uppercase tracking-wider text-[#8b93a6] block mb-1">Starting Bid ($B)</label>
            <input
              type="number"
              value={startingBid}
              onChange={e => setStartingBid(Number(e.target.value))}
              min={1}
              className="w-full bg-[#0a0a0f] border border-[#2e3144] rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
              required
            />
          </div>
          <button
            type="submit"
            className="py-2.5 px-4 rounded-lg bg-[#1f1b0a] border border-[#c9a227] text-[#d4af37] text-xs font-bold uppercase hover:bg-[#2a240c] flex items-center justify-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" /> Start Auction
          </button>
        </form>
      </div>

      <div className="bg-[#12131c] border border-[#232533] rounded-2xl p-6">
        <h3 className="text-sm font-bold uppercase tracking-widest text-[#8b93a6] mb-4">Active Auctions</h3>
        
        {(!gameState?.auctions || gameState.auctions.length === 0) ? (
          <div className="text-center py-8 text-[#555a6d] text-xs font-mono">No active auctions at this time.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {gameState.auctions.map(auc => (
              <div key={auc.id} className="bg-[#0a0a0f] border border-[#2e3144] rounded-xl p-4 space-y-3 relative overflow-hidden">
                {auc.isResolved && <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-10 font-bold text-rose-400 uppercase tracking-widest">Concluded</div>}
                <div className="flex justify-between items-start">
                  <h4 className="text-sm font-bold text-slate-100">{auc.title}</h4>
                  <span className="px-2 py-0.5 rounded bg-[#161826] border border-[#c9a227]/40 text-[#d4af37] text-[10px] font-mono">
                    {auc.category}
                  </span>
                </div>
                
                <div className="space-y-1 text-xs text-[#8b93a6]">
                  <div className="flex justify-between items-center">
                    <span>Highest Bid:</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1"><TrendingUp className="w-3 h-3"/> ${auc.highestBid}B</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Leading:</span>
                    <span className="text-slate-300">{auc.highestBidderName || 'None'}</span>
                  </div>
                  <div className="flex justify-between items-center mt-2 pt-2 border-t border-[#1e202f]">
                    <span className="flex items-center gap-1 text-[#c9a227]"><Clock className="w-3 h-3"/> Ends in:</span>
                    <span className="font-mono text-[#d4af37]">{formatTimeRemaining(auc.endsAt)}</span>
                  </div>
                  {!auc.isResolved && (
                    <button
                      onClick={() => gmResolveAuction(auc.id)}
                      className="w-full mt-2 py-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900 border border-rose-500/30 text-rose-300 text-xs font-mono font-bold transition-colors"
                    >
                      Conclude Early
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
