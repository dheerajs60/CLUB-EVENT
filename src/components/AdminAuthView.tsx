import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { HexagonLogo } from './HexagonLogo.js';
import { 
  ShieldAlert, 
  Lock, 
  KeyRound, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  ChevronLeft, 
  Terminal, 
  Cpu, 
  AlertTriangle 
} from 'lucide-react';

export const AdminAuthView: React.FC = () => {
  const { loginGm, navigateTo } = useGameStore();

  const [password, setPassword] = useState('');
  const [adminName, setAdminName] = useState('Chief Adjudicator');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const [isAdminLoading, setIsAdminLoading] = useState(false);

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setIsAdminLoading(true);

    if (!password.trim()) {
      setLocalError('Please enter the Admin Security Key.');
      return;
    }

    const res = await loginGm(adminName.trim(), password.trim());
    setIsAdminLoading(false);
    if (!res.success) {
      setLocalError(res.error || 'Authentication rejected by Event Security Engine.');
    }
  };

  const handleQuickKey = (key: string) => {
    setPassword(key);
    setLocalError(null);
  };

  return (
    <div className="min-h-screen bg-[#07080d] text-[#8b93a6] flex flex-col justify-between selection:bg-[#c9a227] selection:text-[#0a0a0f] relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(201,162,39,0.08),_transparent_60%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_rgba(16,24,48,0.4),_transparent_70%)] pointer-events-none" />

      {/* Top Header */}
      <header className="relative z-10 border-b border-[#181a26] px-6 py-4 flex items-center justify-between">
        <button
          onClick={() => navigateTo('LANDING')}
          className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#8a92aa] hover:text-[#c9a227] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Public Portal</span>
        </button>

        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#c9a227] animate-pulse" />
          <span className="font-mono text-xs uppercase tracking-widest text-[#e2e8f0]">
            COMMAND CONTROLLER INGRESS
          </span>
        </div>

        <button
          onClick={() => navigateTo('PLAYER_AUTH')}
          className="text-xs uppercase tracking-widest text-[#666c80] hover:text-[#c9a227] transition-colors"
        >
          Delegate Login
        </button>
      </header>

      {/* Main Console Box */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6 my-6">
        <div className="w-full max-w-md bg-[#0d0e17] border border-[#202334] rounded-xl p-6 sm:p-8 shadow-2xl relative">
          {/* Top Security Line */}
          <div className="absolute top-0 left-6 right-6 h-[2px] bg-gradient-to-r from-transparent via-[#c9a227] to-transparent" />

          {/* Console Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#141624] border border-[#262a40] text-[#c9a227] mb-3 shadow-inner">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h1 className="font-serif text-2xl font-bold text-[#f3f4f6] tracking-wide">
              Game Master Command Center
            </h1>
            <p className="text-xs text-[#70788e] mt-1.5 leading-relaxed font-mono">
              EVENT DIRECTOR AUTHORIZATION GATE
            </p>
          </div>

          {/* Separation of Concerns Policy Note */}
          <div className="bg-[#121420] border border-[#212437] rounded-lg p-3.5 mb-5 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-[#c9a227] shrink-0 mt-0.5" />
            <div className="text-[11px] leading-relaxed text-[#929cb3]">
              <span className="text-[#e2e8f0] font-semibold">Tournament Director Access:</span>{' '}
              The Admin oversees match phases, global threat meters, macro economics, and crisis injection. The Admin does not govern a single nation.
            </div>
          </div>

          {/* Error Banner */}
          {(localError || adminError) && (
            <div className="mb-5 p-3.5 bg-[#291316] border border-[#522126] text-[#ff8585] rounded-lg text-xs flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{localError || adminError}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleAdminSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#757f95] font-medium mb-1.5">
                Admin Adjudicator Designation
              </label>
              <input
                type="text"
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                placeholder="Chief Adjudicator"
                className="w-full bg-[#07080d] border border-[#1e2233] rounded-lg px-3.5 py-2.5 text-sm text-[#f1f3f9] placeholder-[#43485b] focus:outline-none focus:border-[#c9a227] focus:ring-1 focus:ring-[#c9a227] font-mono transition-all"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#757f95] font-medium mb-1.5">
                Admin Security Key
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter master security key"
                  className="w-full bg-[#07080d] border border-[#1e2233] rounded-lg px-3.5 py-2.5 pr-10 text-sm text-[#f1f3f9] placeholder-[#43485b] focus:outline-none focus:border-[#c9a227] focus:ring-1 focus:ring-[#c9a227] font-mono transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#565d73] hover:text-[#a0a9c2] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isAdminLoading}
              className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-[#c9a227] to-[#e4be42] text-[#0a0a0f] font-semibold text-sm rounded-lg hover:brightness-110 active:brightness-95 transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#c9a227]/10 disabled:opacity-50"
            >
              {isAdminLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-[#0a0a0f] border-t-transparent rounded-full animate-spin" />
                  <span>Verifying Command Credentials...</span>
                </div>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  <span>Unlock Command Center</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Keys */}
          <div className="mt-8 pt-5 border-t border-[#1a1c27]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] uppercase tracking-wider text-[#575f73] font-mono">
                Master Passkeys
              </span>
              <span className="text-[10px] text-[#4d5366]">Click to auto-fill</span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleQuickKey('MASTER_GM_2026')}
                className="flex-1 py-1.5 px-2 bg-[#07080d] hover:bg-[#131522] border border-[#1b1e2c] hover:border-[#c9a227]/40 rounded text-center text-[10px] font-mono text-[#a4aec7] transition-all"
              >
                MASTER_GM_2026
              </button>
              <button
                type="button"
                onClick={() => handleQuickKey('gm2026')}
                className="py-1.5 px-3 bg-[#07080d] hover:bg-[#131522] border border-[#1b1e2c] hover:border-[#c9a227]/40 rounded text-center text-[10px] font-mono text-[#a4aec7] transition-all"
              >
                gm2026
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#181a26] py-4 px-6 text-center text-[11px] text-[#424759] font-mono">
        Authoritative Port 3000 • Event Adjudicator Console • ChainQuest Summit
      </footer>
    </div>
  );
};
