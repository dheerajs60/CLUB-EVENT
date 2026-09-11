import React, { useState, useEffect } from 'react';
import { useGameStore } from '../../store/gameStore.js';
import { OPERATIONAL_ACTIONS, OperationalAction } from '../../../shared/operationalActions.js';
import { BrainCircuit, Zap, CheckCircle2, ChevronRight, AlertTriangle, TrendingUp, Cpu } from 'lucide-react';
import { CountryStats } from '../../types.js';

interface MlAdvisorProps {
  onClose: () => void;
}

export const MlAdvisor: React.FC<MlAdvisorProps> = ({ onClose }) => {
  const { teams, currentUser, spendAction } = useGameStore();
  const currentTeam = teams.find((t) => t.id === currentUser?.teamId);
  
  const [analyzing, setAnalyzing] = useState(true);
  const [recommendations, setRecommendations] = useState<OperationalAction[]>([]);
  const [analysisText, setAnalysisText] = useState('');
  
  useEffect(() => {
    if (!currentTeam) return;
    
    // Fetch live AI analysis from the backend
    setAnalyzing(true);
    fetch('/api/ai/advice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teamId: currentTeam.id })
    })
    .then(res => res.json())
    .then(data => {
      if (data.success && data.advice) {
        const ad = data.advice;
        let finalAnalysis = '';
        if (ad.criticalWarnings && ad.criticalWarnings.length > 0) {
          finalAnalysis += "CRITICAL WARNINGS: " + ad.criticalWarnings.join(' ') + "\n\n";
        }
        if (ad.strategicOpportunities && ad.strategicOpportunities.length > 0) {
          finalAnalysis += "STRATEGIC ANALYSIS: " + ad.strategicOpportunities.join(' ') + "\n\n";
        }
        setAnalysisText(finalAnalysis.trim());
      } else {
        setAnalysisText("AI Heuristics Engine failed to process data.");
      }
      analyzeState(currentTeam.stats, currentTeam.appliedActionIds, currentTeam.actionPoints, currentTeam.activeProjects?.map(p => p.actionId) || []);
      setAnalyzing(false);
    })
    .catch(() => {
      setAnalysisText("Connection to AI Subnet lost.");
      setAnalyzing(false);
    });
  }, [currentTeam]);

  const analyzeState = (stats: CountryStats, appliedIds: string[], ap: number, activeIds: string[]) => {
    // Local heuristic fallback just for finding best actions
    const vulnerabilities = [
      { key: 'happiness', val: stats.happiness, name: 'Public Happiness' },
      { key: 'infrastructure', val: stats.infrastructure, name: 'Infrastructure' },
      { key: 'treasury', val: stats.treasury, name: 'Treasury Reserves' },
      ...Object.entries(stats.resources || {}).map(([resId, resData]) => ({
        key: resId,
        val: resData.stockpile,
        name: `${resId} Stockpile`
      }))
    ].sort((a, b) => a.val - b.val);

    const primaryConcern = vulnerabilities[0];

    // 2. Find best operational actions to address it
    const availableActions = OPERATIONAL_ACTIONS.filter(a => 
      (a.role === currentUser?.role || a.role === 'ANY' || currentUser?.role === 'PRIME_MINISTER')
    );

    // Score actions based on how much they help the primary concern, affordability, etc.
    const scoredActions = availableActions.map(action => {
      let score = 0;
      
      // Check if action provides the resource we lack
      if (action.effect.resources && action.effect.resources[primaryConcern.key]) {
        score += 100;
      }
      if (action.effect.stats && action.effect.stats[primaryConcern.key as keyof CountryStats]) {
          score += 100;
      }
      
      // Penalty if we can't afford it right now
      if (action.cost.treasury && stats.treasury < action.cost.treasury) score -= 50; 
      if (action.cost.ap && ap < action.cost.ap) score -= 50;

      return { action, score };
    });

    // Sort by score and take top 3
    const topActions = scoredActions.sort((a, b) => b.score - a.score).slice(0, 3).map(sa => sa.action);
    setRecommendations(topActions);
  };

  const [isSubmitting, setIsSubmitting] = useState(false);
  const handleQueueProject = async (actionId: string) => {
    if (!currentTeam || !currentUser) return;
    setIsSubmitting(true);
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
        setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 w-96 bg-[#0a0b10]/95 backdrop-blur-xl border-l border-[#c9a227]/30 shadow-2xl z-50 flex flex-col transform transition-transform duration-300">
      
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[#222436] bg-gradient-to-r from-[#12131c] to-[#0a0b10]">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <Cpu className="w-5 h-5 text-[#c9a227]" />
            {analyzing && <span className="absolute -top-1 -right-1 w-2 h-2 bg-amber-500 rounded-full animate-ping" />}
          </div>
          <h3 className="font-serif-heading font-bold text-slate-100 tracking-wide">
            A.E.G.I.S. Advisor
          </h3>
        </div>
        <button onClick={onClose} className="text-[#8b93a6] hover:text-slate-200 transition-colors">
          ✕
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        
        {/* Analysis Readout */}
        <div className="bg-[#12141c] border border-[#2e3146] rounded-xl p-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#c9a227]" />
          <div className="flex items-start gap-3">
            <BrainCircuit className={`w-5 h-5 mt-0.5 ${analyzing ? 'text-amber-500 animate-pulse' : 'text-[#c9a227]'}`} />
            <div>
              <h4 className="text-[10px] font-mono text-[#8b93a6] uppercase tracking-wider mb-1.5">
                Strategic Assessment
              </h4>
              {analyzing ? (
                <div className="space-y-2 mt-2">
                  <div className="h-2 bg-[#222436] rounded w-3/4 animate-pulse" />
                  <div className="h-2 bg-[#222436] rounded w-full animate-pulse" />
                  <div className="h-2 bg-[#222436] rounded w-5/6 animate-pulse" />
                </div>
              ) : (
                <p className="text-sm text-slate-200 leading-relaxed" dangerouslySetInnerHTML={{__html: analysisText.replace(/\*\*(.*?)\*\*/g, '<span class="text-[#d4af37] font-bold">$1</span>')}} />
              )}
            </div>
          </div>
        </div>

        {/* Recommendations */}
        {!analyzing && (
          <div className="space-y-3">
            <h4 className="text-[11px] font-mono text-[#8b93a6] uppercase tracking-wider flex items-center gap-2">
              <TrendingUp className="w-3.5 h-3.5" />
              Optimal Interventions
            </h4>
            
            {recommendations.length > 0 ? recommendations.map((action, idx) => {
              let canAfford = true;
              if (action.cost.treasury && currentTeam && currentTeam.stats.treasury < action.cost.treasury) canAfford = false;
              if (action.cost.ap && currentTeam && currentTeam.actionPoints < action.cost.ap) canAfford = false;
              
              return (
                <div key={action.id} className="bg-[#0f1017] border border-[#2e3146] rounded-xl p-4 hover:border-[#c9a227]/50 transition-colors group">
                  <div className="flex justify-between items-start mb-2">
                    <h5 className="font-bold text-slate-100 text-sm">{action.title}</h5>
                    {idx === 0 && <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20">#1 REC</span>}
                  </div>
                  
                  <div className="text-xs text-[#8b93a6] mb-3 leading-relaxed space-y-1 bg-black/20 p-2 rounded">
                    <div className="text-[#c9a227] font-semibold mb-1">Impact Analysis Matrix:</div>
                    <div className="grid grid-cols-[100px_1fr] gap-x-2">
                        <span className="text-slate-400">Directive →</span> <span className="text-slate-300">{action.title}</span>
                        <span className="text-slate-400">Cost →</span> <span className={canAfford ? 'text-indigo-400' : 'text-rose-400'}>${action.cost.treasury || 0}B, {action.cost.ap || 0} AP</span>
                        <span className="text-slate-400">Impact →</span> <span className="text-emerald-400 font-mono">{action.expectedImpactString || 'Effect varies'}</span>
                        <span className="text-slate-400">Risks →</span> <span className="text-rose-400">May deplete critical reserves</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-mono font-bold ${canAfford ? 'text-[#d4af37]' : 'text-rose-400'}`}>
                        ${action.cost.treasury || 0}B
                      </span>
                    </div>
                    
                    <button
                      onClick={() => handleQueueProject(action.id)}
                      disabled={!canAfford || isSubmitting}
                      className="px-3 py-1.5 rounded-lg bg-[#181a28] border border-[#3b3e58] text-[#8b93a6] hover:text-slate-100 hover:border-[#c9a227] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-1 text-[11px] font-bold uppercase"
                    >
                      Execute <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            }) : (
              <div className="text-center p-6 border border-dashed border-[#2e3146] rounded-xl">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-50" />
                <p className="text-xs text-[#8b93a6]">No interventions recommended. All available projects completed or unaffordable.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
