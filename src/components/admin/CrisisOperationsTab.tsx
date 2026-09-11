import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore.js';
import { GENERAL_CRISES_POOL, ZONAL_CRISES_POOL, WORLD_THREAT_CRISIS } from '../../data/crises.js';
import { DEVELOPMENT_ACTIONS } from '../../data/actions.js';
import { 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  Zap, 
  Clock, 
  Flame, 
  Plus, 
  RotateCcw,
  Sparkles,
  Building2
} from 'lucide-react';

export const CrisisOperationsTab: React.FC = () => {
  const {
    adminTriggerCrisis,
    adminResolveCrisis,
    adminDispatchOperation,
    teams,
  } = useGameStore();

  // Trigger crisis form state
  const [targetCountryId, setTargetCountryId] = useState('');
  const [selectedCrisisCategory, setSelectedCrisisCategory] = useState<'GENERAL' | 'ZONAL' | 'WORLD'>('GENERAL');
  const [selectedCrisisId, setSelectedCrisisId] = useState(GENERAL_CRISES_POOL[0].id);

  // Dispatch directive form state
  const [opCountryId, setOpCountryId] = useState('');
  const [opTitle, setOpTitle] = useState('Emergency Industrial Mobilization');
  const [opCategory, setOpCategory] = useState<'Resource' | 'Diplomatic' | 'Technological' | 'Security'>('Resource');
  const [opSeconds, setOpSeconds] = useState(60);

  const crisisList = 
    selectedCrisisCategory === 'GENERAL' 
      ? GENERAL_CRISES_POOL 
      : selectedCrisisCategory === 'ZONAL' 
      ? ZONAL_CRISES_POOL 
      : [WORLD_THREAT_CRISIS];

  const handleTriggerCrisis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCountryId || !selectedCrisisId) return;
    await adminTriggerCrisis(targetCountryId, selectedCrisisId);
  };

  const handleDispatchOp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!opCountryId || !opTitle.trim()) return;
    await adminDispatchOperation(opCountryId, opTitle.trim(), opCategory, Number(opSeconds));
  };

  // Dynamically compute active crises from all teams
  const activeCrisesList = teams.flatMap(team => {
    if (team.activeCrisis) {
      return [{ ...team.activeCrisis, countryId: team.id, countryName: team.name }];
    }
    return [];
  });

  // Dynamically compute active operations from all teams' activeProjects
  const activeOperationsList = teams.flatMap(team => {
    if (team.activeProjects && team.activeProjects.length > 0) {
      return team.activeProjects.map(proj => {
        const actionDef = DEVELOPMENT_ACTIONS.find(a => a.id === proj.actionId);
        return {
          id: proj.id,
          actionTitle: actionDef ? actionDef.title : 'Unknown Directive',
          countryName: team.name,
          playerName: 'Cabinet', // Approximated
          role: actionDef ? actionDef.role : 'UNKNOWN',
          remainingSeconds: proj.remainingSeconds,
          totalSeconds: proj.durationSeconds,
        };
      });
    }
    return [];
  });

  return (
    <div className="space-y-6">
      {/* 1. TOP DUAL ACTION PANELS: CRISIS TRIGGER & DIRECTIVE DISPATCH */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Panel: Crisis Trigger Console */}
        <div className="bg-[#0e0f16] border border-[#222436] rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#1b1d2c]">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <h3 className="text-sm font-bold font-serif-heading text-slate-100 uppercase tracking-wider">
                Unilateral Crisis Trigger Console
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-950/60 text-rose-400 border border-rose-500/30">
              AUTHORITY DISPATCH
            </span>
          </div>

          <form onSubmit={handleTriggerCrisis} className="space-y-3">
            <div>
              <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                Target Sovereign Nation
              </label>
              <select
                value={targetCountryId}
                onChange={(e) => setTargetCountryId(e.target.value)}
                required
                className="w-full bg-[#13141f] border border-[#26283b] rounded-xl p-2.5 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
              >
                <option value="">Select country...</option>
                {teams.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.zoneName})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedCrisisCategory('GENERAL');
                  setSelectedCrisisId(GENERAL_CRISES_POOL[0].id);
                }}
                className={`py-1.5 px-2 rounded-lg text-xs font-mono font-bold border transition-colors ${
                  selectedCrisisCategory === 'GENERAL'
                    ? 'bg-[#1b190f] border-[#c9a227] text-[#d4af37]'
                    : 'bg-[#13141f] border-[#26283b] text-[#8b93a6]'
                }`}
              >
                National Crises
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedCrisisCategory('ZONAL');
                  setSelectedCrisisId(ZONAL_CRISES_POOL[0].id);
                }}
                className={`py-1.5 px-2 rounded-lg text-xs font-mono font-bold border transition-colors ${
                  selectedCrisisCategory === 'ZONAL'
                    ? 'bg-[#1b190f] border-[#c9a227] text-[#d4af37]'
                    : 'bg-[#13141f] border-[#26283b] text-[#8b93a6]'
                }`}
              >
                Regional Shocks
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedCrisisCategory('WORLD');
                  setSelectedCrisisId(WORLD_THREAT_CRISIS.id);
                }}
                className={`py-1.5 px-2 rounded-lg text-xs font-mono font-bold border transition-colors ${
                  selectedCrisisCategory === 'WORLD'
                    ? 'bg-[#1b190f] border-[#c9a227] text-[#d4af37]'
                    : 'bg-[#13141f] border-[#26283b] text-[#8b93a6]'
                }`}
              >
                Planetary Threats
              </button>
            </div>

            <div>
              <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                Crisis Incident Definition
              </label>
              <select
                value={selectedCrisisId}
                onChange={(e) => setSelectedCrisisId(e.target.value)}
                className="w-full bg-[#13141f] border border-[#26283b] rounded-xl p-2.5 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
              >
                {crisisList.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.relevantRole ? c.relevantRole.replace('MINISTER_', '') : 'ALL'})
                  </option>
                ))}
              </select>
            </div>

            {/* Selected Crisis Briefing Preview */}
            {(() => {
              const def = crisisList.find((c) => c.id === selectedCrisisId);
              if (!def) return null;
              return (
                <div className="p-3 bg-[#161723] border border-[#2c2e43] rounded-xl text-xs space-y-1">
                  <div className="font-bold text-slate-200">{def.title}</div>
                  <p className="text-[11px] text-[#8b93a6] leading-relaxed">{def.briefing}</p>
                </div>
              );
            })()}

            <button
              type="submit"
              disabled={!targetCountryId}
              className="w-full py-2 rounded-xl bg-rose-950/70 hover:bg-rose-900 border border-rose-500/50 text-rose-200 text-xs font-mono font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <AlertTriangle className="w-4 h-4" /> Trigger Incident on Nation
            </button>
          </form>
        </div>

        {/* Right Panel: Launch Sovereign Directive Operation */}
        <div className="bg-[#0e0f16] border border-[#222436] rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#1b1d2c]">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#c9a227]" />
              <h3 className="text-sm font-bold font-serif-heading text-slate-100 uppercase tracking-wider">
                Dispatch Real-Time Directive Operation
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#1f1b0a] text-[#d4af37] border border-[#c9a227]/30">
              COUNTDOWN TIMED
            </span>
          </div>

          <form onSubmit={handleDispatchOp} className="space-y-3">
            <div>
              <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                Target Nation for Operation
              </label>
              <select
                value={opCountryId}
                onChange={(e) => setOpCountryId(e.target.value)}
                required
                className="w-full bg-[#13141f] border border-[#26283b] rounded-xl p-2.5 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
              >
                <option value="">Select country...</option>
                {teams.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.zoneName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                Operation Directive Name
              </label>
              <input
                type="text"
                value={opTitle}
                onChange={(e) => setOpTitle(e.target.value)}
                placeholder="e.g. Accelerated Nuclear Power Expansion..."
                className="w-full bg-[#13141f] border border-[#26283b] rounded-xl p-2.5 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                  Category
                </label>
                <select
                  value={opCategory}
                  onChange={(e) => setOpCategory(e.target.value as any)}
                  className="w-full bg-[#13141f] border border-[#26283b] rounded-xl p-2.5 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
                >
                  <option value="Resource">Resource Deployment</option>
                  <option value="Diplomatic">Diplomatic Accord</option>
                  <option value="Technological">Tech Innovation</option>
                  <option value="Security">Civil Security</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-[#8b93a6] mb-1">
                  Execution Duration (Sec)
                </label>
                <input
                  type="number"
                  value={opSeconds}
                  onChange={(e) => setOpSeconds(Number(e.target.value))}
                  min={10}
                  max={600}
                  className="w-full bg-[#13141f] border border-[#26283b] rounded-xl p-2.5 text-xs text-slate-100 focus:outline-none focus:border-[#c9a227]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!opCountryId || !opTitle.trim()}
              className="w-full py-2 rounded-xl bg-[#1f1b0a] hover:bg-[#2c260c] border border-[#c9a227] text-[#d4af37] text-xs font-mono font-bold flex items-center justify-center gap-1.5 disabled:opacity-50 mt-4"
            >
              <Zap className="w-4 h-4" /> Dispatch Operation Timer
            </button>
          </form>
        </div>
      </div>

      {/* NEW: CUSTOM GLOBAL EVENT TRIGGER */}
      <div className="bg-[#0e0f16] border border-[#c9a227]/40 rounded-2xl p-5 shadow-lg space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#1b1d2c]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold font-serif-heading text-slate-100 uppercase tracking-wider">
              World Event Engine (Custom Broadcast)
            </h3>
          </div>
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-950/60 text-cyan-400 border border-cyan-500/30">
            SYSTEM NOTIFICATION
          </span>
        </div>

        <form onSubmit={async (e) => {
          e.preventDefault();
          const target = e.target as typeof e.target & {
            eventType: { value: string };
            eventTitle: { value: string };
            eventMessage: { value: string };
            eventSeverity: { value: string };
          };
          const { gmTriggerEvent } = useGameStore.getState();
          await gmTriggerEvent(
            target.eventType.value,
            target.eventTitle.value,
            target.eventMessage.value,
            target.eventSeverity.value
          );
          target.eventTitle.value = '';
          target.eventMessage.value = '';
          alert('Global Event Broadcasted!');
        }} className="space-y-4">
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-[#8b93a6] mb-1">Event Type</label>
              <select name="eventType" className="w-full bg-[#13141f] border border-[#26283b] rounded-xl p-2.5 text-xs text-slate-100">
                <option value="MARKET_CRASH">Market Crash (Damages Economy)</option>
                <option value="AUCTION_START">Global Resource Auction</option>
                <option value="GLOBAL_EVENT">Generic World Event</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono text-[#8b93a6] mb-1">Severity</label>
              <select name="eventSeverity" className="w-full bg-[#13141f] border border-[#26283b] rounded-xl p-2.5 text-xs text-slate-100">
                <option value="CRITICAL">CRITICAL</option>
                <option value="WARNING">WARNING</option>
                <option value="INFO">INFO</option>
                <option value="SUCCESS">SUCCESS</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-[#8b93a6] mb-1">Popup Title</label>
            <input name="eventTitle" required type="text" placeholder="e.g. Global Tech Deficit" className="w-full bg-[#13141f] border border-[#26283b] rounded-xl p-2.5 text-xs text-slate-100" />
          </div>

          <div>
            <label className="block text-xs font-mono text-[#8b93a6] mb-1">Broadcast Message</label>
            <textarea name="eventMessage" required rows={3} placeholder="Describe the event to all cabinets..." className="w-full bg-[#13141f] border border-[#26283b] rounded-xl p-2.5 text-xs text-slate-100" />
          </div>

          <button type="submit" className="w-full py-2.5 rounded-xl bg-[#0f172a] hover:bg-[#1e293b] border border-cyan-800 text-cyan-400 text-xs font-bold uppercase tracking-wider transition-colors">
            Trigger Network-Wide Popup
          </button>
        </form>
      </div>

      {/* 2. ACTIVE LIVE INCIDENTS & OPERATIONS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Active Crises List */}
        <div className="bg-[#0e0f16] border border-[#222436] rounded-2xl p-5 shadow-lg space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-[#1b1d2c]">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <h3 className="text-sm font-bold font-serif-heading text-slate-100 uppercase tracking-wider">
                Active Crises Incurred ({activeCrisesList.length})
              </h3>
            </div>
          </div>

          {activeCrisesList.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#8b93a6] font-mono border border-dashed border-[#222436] rounded-xl">
              No active crises currently assigned to any sovereign nation.
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {activeCrisesList.map((c) => (
                <div 
                  key={c.id}
                  className="p-3.5 bg-[#13141f] border border-rose-500/40 rounded-xl space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-100">{c.title}</span>
                        <span className="text-xs font-semibold text-[#c9a227]">[{c.countryName}]</span>
                      </div>
                      <span className="text-[10px] font-mono text-[#8b93a6]">
                        Category: {c.category} • Assigned: {new Date(c.assignedAt).toLocaleTimeString()}
                      </span>
                    </div>

                    <button
                      onClick={() => adminResolveCrisis(c.countryId)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-300 font-mono font-bold text-xs"
                    >
                      Resolve Crisis
                    </button>
                  </div>

                  <p className="text-[11px] text-[#8b93a6] leading-relaxed">
                    {c.briefing}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-[#1f2133] text-[11px] font-mono">
                    <span className="text-[#8b93a6]">Mitigation Status:</span>
                    <span className="font-bold text-rose-400">{c.mitigationRate}% Mitigated</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Active In-Flight Operations */}
        <div className="bg-[#0e0f16] border border-[#222436] rounded-2xl p-5 shadow-lg space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-[#1b1d2c]">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#c9a227]" />
              <h3 className="text-sm font-bold font-serif-heading text-slate-100 uppercase tracking-wider">
                In-Flight Directive Timers ({activeOperationsList.length})
              </h3>
            </div>
          </div>

          {activeOperationsList.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#8b93a6] font-mono border border-dashed border-[#222436] rounded-xl">
              No operations currently executing. Launch a directive above to initialize countdown.
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {activeOperationsList.map((op) => {
                const pct = Math.max(0, Math.min(100, Math.round(((op.totalSeconds - op.remainingSeconds) / op.totalSeconds) * 100)));
                return (
                  <div
                    key={op.id}
                    className="p-3.5 bg-[#13141f] border border-[#2b2e42] rounded-xl space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-100">{op.actionTitle}</span>
                          <span className="text-xs font-semibold text-[#c9a227]">[{op.countryName}]</span>
                        </div>
                        <span className="text-[10px] font-mono text-[#8b93a6]">
                          Initiator: {op.playerName} ({op.role})
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-mono font-bold text-[#d4af37]">
                          {op.remainingSeconds}s
                        </span>
                      </div>
                    </div>

                    <div className="w-full bg-[#1a1c29] h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-[#c9a227] h-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
