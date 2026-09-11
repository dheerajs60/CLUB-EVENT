import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore.js';
import { AdminAuditLog, ServerEventFeedItem } from '../../types.js';
import { 
  FileText, 
  Search, 
  Filter, 
  Download, 
  ShieldCheck, 
  Activity, 
  AlertTriangle, 
  Clock, 
  RefreshCw,
  Terminal,
  CheckCircle2,
  XCircle
} from 'lucide-react';

export const LiveEventAuditTab: React.FC = () => {
  const {
    chatMessages,
    adminFetchAuditLogs,
  } = useGameStore();

  const adminRecentEvents = chatMessages.map(c => ({
    id: c.id,
    timestamp: c.timestamp,
    eventType: c.isAnnouncement ? 'GLOBAL_EVENT' : 'ACTION_COMPLETED',
    message: c.content,
    severity: c.isAnnouncement ? 'WARNING' : 'INFO',
    countryName: c.teamName,
    countryId: c.teamId
  }));

  const adminAuditLogs = chatMessages
    .filter(c => c.playerRole === 'GM' || c.playerName === 'Admin')
    .map(c => ({
      id: c.id,
      timestamp: c.timestamp,
      adminId: c.teamId || 'admin',
      adminName: c.playerName,
      action: c.isAnnouncement ? 'BROADCAST' : 'SYSTEM_ACTION',
      target: c.targetTeamId || 'ALL',
      result: 'SUCCESS',
      details: c.content,
      ipAddress: '127.0.0.1'
    }));

  const [streamMode, setStreamMode] = useState<'EVENTS' | 'AUDIT'>('EVENTS');
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');

  const filteredEvents = adminRecentEvents.filter((ev) => {
    const matchesSearch = !searchQuery || 
      ev.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.eventType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ev.countryName && ev.countryName.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesSeverity = severityFilter === 'ALL' || ev.severity === severityFilter;

    return matchesSearch && matchesSeverity;
  });

  const filteredAuditLogs = adminAuditLogs.filter((log) => {
    const matchesSearch = !searchQuery ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.targetId && log.targetId.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (log.adminName && log.adminName.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesSearch;
  });

  const handleExportJSON = () => {
    const data = streamMode === 'EVENTS' ? adminRecentEvents : adminAuditLogs;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chainquest_${streamMode.toLowerCase()}_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* 1. CONTROLS BAR: MODE SWITCHER, SEARCH, SEVERITY, EXPORT */}
      <div className="bg-[#0e0f16] border border-[#222436] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {/* Mode Switcher */}
          <div className="flex rounded-xl bg-[#13141f] p-1 border border-[#26283b]">
            <button
              onClick={() => setStreamMode('EVENTS')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors flex items-center gap-1.5 ${
                streamMode === 'EVENTS'
                  ? 'bg-[#1b190f] text-[#d4af37] border border-[#c9a227]/40'
                  : 'text-[#8b93a6] hover:text-slate-200'
              }`}
            >
              <Activity className="w-3.5 h-3.5" /> Live Simulation Feed ({adminRecentEvents.length})
            </button>
            <button
              onClick={() => {
                setStreamMode('AUDIT');
                adminFetchAuditLogs();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors flex items-center gap-1.5 ${
                streamMode === 'AUDIT'
                  ? 'bg-[#1b190f] text-[#d4af37] border border-[#c9a227]/40'
                  : 'text-[#8b93a6] hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Sovereign Audit Ledger ({adminAuditLogs.length})
            </button>
          </div>

          {/* Search Query */}
          <div className="relative w-64">
            <Search className="w-4 h-4 text-[#8b93a6] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search logs or events..."
              className="w-full bg-[#13141f] border border-[#26283b] rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-100 placeholder-[#555a6d] focus:outline-none focus:border-[#c9a227]"
            />
          </div>

          {streamMode === 'EVENTS' && (
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="bg-[#13141f] border border-[#26283b] rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-[#c9a227]"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">Critical Only</option>
              <option value="WARN">Warnings Only</option>
              <option value="INFO">Info Only</option>
              <option value="SUCCESS">Success Only</option>
            </select>
          )}
        </div>

        <div className="flex items-center gap-2">
          {streamMode === 'AUDIT' && (
            <button
              onClick={() => adminFetchAuditLogs()}
              className="px-3 py-1.5 rounded-lg bg-[#161722] hover:bg-[#202230] border border-[#2b2e42] text-xs font-mono text-slate-200 flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          )}
          <button
            onClick={handleExportJSON}
            className="px-3 py-1.5 rounded-lg bg-[#1f1b0a] hover:bg-[#2c260c] border border-[#c9a227] text-xs font-mono font-bold text-[#d4af37] flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export JSON
          </button>
        </div>
      </div>

      {/* 2. EVENT STREAM / AUDIT LOG LIST */}
      <div className="bg-[#0e0f16] border border-[#222436] rounded-2xl shadow-lg overflow-hidden">
        {streamMode === 'EVENTS' ? (
          /* Live Simulation Event Stream */
          <div className="divide-y divide-[#1c1e2d] max-h-[600px] overflow-y-auto">
            {filteredEvents.length === 0 ? (
              <div className="p-12 text-center text-xs font-mono text-[#8b93a6]">
                No matching simulation events detected.
              </div>
            ) : (
              filteredEvents.map((ev) => (
                <div 
                  key={ev.id}
                  className="p-4 hover:bg-[#131420] transition-colors flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <span className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                      ev.severity === 'CRITICAL' ? 'bg-rose-500 animate-pulse' :
                      ev.severity === 'WARNING' ? 'bg-amber-400' :
                      ev.severity === 'SUCCESS' ? 'bg-emerald-400' : 'bg-sky-400'
                    }`} />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-100">
                          {ev.eventType}
                        </span>
                        {ev.countryName && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#1b190f] text-[#d4af37] border border-[#c9a227]/30">
                            {ev.countryName}
                          </span>
                        )}
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                          ev.severity === 'CRITICAL' ? 'text-rose-400 bg-rose-950/40' :
                          ev.severity === 'WARNING' ? 'text-amber-400 bg-amber-950/40' :
                          ev.severity === 'SUCCESS' ? 'text-emerald-400 bg-emerald-950/40' : 'text-sky-400 bg-sky-950/40'
                        }`}>
                          {ev.severity}
                        </span>
                      </div>
                      <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                        {ev.message}
                      </p>
                    </div>
                  </div>

                  <span className="font-mono text-[11px] text-[#6f768b] shrink-0">
                    {new Date(ev.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>
              ))
            )}
          </div>
        ) : (
          /* Authoritative Security Audit Ledger */
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#222436] bg-[#12131d] text-[11px] font-mono uppercase tracking-wider text-[#8b93a6]">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Adjudicator</th>
                  <th className="py-3 px-4">Target Entity</th>
                  <th className="py-3 px-4">Outcome</th>
                  <th className="py-3 px-4 text-right">Client Origin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1c1e2d] font-mono">
                {filteredAuditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-[#8b93a6]">
                      No administrative audit records logged yet.
                    </td>
                  </tr>
                ) : (
                  filteredAuditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#131420] transition-colors">
                      <td className="py-3 px-4 text-[#8b93a6]">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-100">{log.action}</span>
                      </td>
                      <td className="py-3 px-4 text-[#d4af37]">
                        {log.adminName || log.adminId}
                      </td>
                      <td className="py-3 px-4 text-slate-300">
                        {log.target || log.targetId || 'SYSTEM_GLOBAL'}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded font-bold ${
                          (log.result || log.outcome) === 'SUCCESS' 
                            ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/40' 
                            : 'bg-rose-950/60 text-rose-400 border border-rose-500/40'
                        }`}>
                          {(log.result || log.outcome) === 'SUCCESS' ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                          {log.result || log.outcome}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right text-[#6f768b]">
                        {log.ipAddress || '127.0.0.1'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
