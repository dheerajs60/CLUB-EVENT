import React, { useState, useEffect, useId } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { HexagonLogo } from './HexagonLogo.js';
import { 
  Shield, 
  ArrowRight, 
  Lock, 
  Sparkles, 
  AlertCircle, 
  Globe2, 
  Crown,
  Users,
  ChevronLeft,
  CheckCircle2,
  KeyRound,
  Building2,
  Copy,
  Check
} from 'lucide-react';

const EMBLEM_PRESETS = [
  { id: 'temple', symbol: '🏛️', label: 'Classical Republic' },
  { id: 'ocean', symbol: '🌊', label: 'Maritime Union' },
  { id: 'power', symbol: '⚡', label: 'Energy Commonwealth' },
  { id: 'eagle', symbol: '🦅', label: 'Federation of the Skies' },
  { id: 'crown', symbol: '👑', label: 'Sovereign Monarchy' },
  { id: 'shield', symbol: '🛡️', label: 'Defender Citadel' },
  { id: 'forest', symbol: '🌲', label: 'Verdant Lands' },
  { id: 'sun', symbol: '☀️', label: 'Solar Dominion' },
  { id: 'grain', symbol: '🌾', label: 'Agrarian Basin' },
  { id: 'industry', symbol: '⚙️', label: 'Industrial Coalition' },
  { id: 'mountain', symbol: '🏔️', label: 'Alpine Bastion' },
  { id: 'dove', symbol: '🕊️', label: 'Peace Accords' },
];

export const PlayerAuthView: React.FC = () => {
  const { 
    createNation, 
    joinNation, 
    loginPlayer, 
    navigateTo, 
    isAuthLoading, 
    authError,
    nationsSummary,
    fetchNationsSummary,
    validateNationUnique
  } = useGameStore();

  const [mode, setMode] = useState<'FOUND' | 'JOIN' | 'LOGIN'>('FOUND');

  // Prime Minister & Nation Founding State
  const [pmName, setPmName] = useState('');
  const [pmContact, setPmContact] = useState('');
  const [nationName, setNationName] = useState('');
  const [nationCode, setNationCode] = useState('');
  const [selectedEmblem, setSelectedEmblem] = useState('🏛️');
  const [accessPasscode, setAccessPasscode] = useState('');

  // Teammate Join Delegation State
  const [teammateName, setTeammateName] = useState('');
  const [teammateContact, setTeammateContact] = useState('');
  const [joinCode, setJoinCode] = useState('');

  // Returning Delegate State
  const [loginIdentifier, setLoginIdentifier] = useState('');

  // Validation State
  const [nameAvailable, setNameAvailable] = useState<boolean | null>(null);
  const [codeAvailable, setCodeAvailable] = useState<boolean | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const nameInputId = useId();
  const codeInputId = useId();
  const pmNameInputId = useId();
  const joinCodeInputId = useId();
  const teammateNameInputId = useId();
  const loginInputId = useId();

  // Fetch nations summary on mount and polling
  useEffect(() => {
    fetchNationsSummary();
    const interval = setInterval(fetchNationsSummary, 4000);
    return () => clearInterval(interval);
  }, [fetchNationsSummary]);

  // Real-time debounce check for Nation Name and Code uniqueness
  useEffect(() => {
    if (mode !== 'FOUND') return;
    if (!nationName.trim() && !nationCode.trim()) {
      setNameAvailable(null);
      setCodeAvailable(null);
      return;
    }

    const timer = setTimeout(async () => {
      setIsValidating(true);
      const res = await validateNationUnique(nationName.trim(), nationCode.trim());
      setNameAvailable(nationName.trim() ? res.nameAvailable : null);
      setCodeAvailable(nationCode.trim() ? res.codeAvailable : null);
      setIsValidating(false);
    }, 450);

    return () => clearTimeout(timer);
  }, [nationName, nationCode, mode, validateNationUnique]);

  const isCapacityReached = false;

  const handleFoundNation = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!pmName.trim()) {
      setLocalError('Please provide your full Prime Minister / Delegate name.');
      return;
    }
    if (!nationName.trim()) {
      setLocalError('Please enter a sovereign nation name.');
      return;
    }
    if (!nationCode.trim() || nationCode.trim().length < 2) {
      setLocalError('Please enter a nation identifier code (2-6 letters).');
      return;
    }

    const res = await createNation({
      name: nationName.trim(),
      code: nationCode.trim().toUpperCase(),
      emblem: selectedEmblem,
      playerName: pmName.trim(),
      emailOrUsername: pmContact.trim() || undefined,
      passcode: accessPasscode.trim() || undefined,
    });

    if (!res.success) {
      setLocalError(res.error || 'Failed to establish sovereign nation.');
    }
  };

  const handleJoinDelegation = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!joinCode.trim()) {
      setLocalError('Please enter the sovereign nation invite/join code.');
      return;
    }
    if (!teammateName.trim()) {
      setLocalError('Please enter your full delegate name.');
      return;
    }

    const res = await joinNation({
      code: joinCode.trim().toUpperCase(),
      playerName: teammateName.trim(),
      emailOrUsername: teammateContact.trim() || undefined,
    });

    if (!res.success) {
      setLocalError(res.error || 'Failed to join sovereign delegation.');
    }
  };

  const handleReturningLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!loginIdentifier.trim()) {
      setLocalError('Please enter your registered delegate name or ID.');
      return;
    }

    const res = await loginPlayer(loginIdentifier.trim());
    if (!res.success) {
      setLocalError(res.error || 'Unable to authenticate delegate session.');
    }
  };

  // Quick Preset Inspiration
  const applyPresetInspiration = (presetName: string, presetCode: string, emblem: string) => {
    setNationName(presetName);
    setNationCode(presetCode);
    setSelectedEmblem(emblem);
    setLocalError(null);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#8b93a6] flex flex-col justify-between selection:bg-[#c9a227] selection:text-[#0a0a0f] relative overflow-x-hidden font-sans">
      {/* Background Subtle Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#171a2a] via-[#0a0a0f] to-[#0a0a0f] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,_rgba(201,162,39,0.05),_transparent_50%)] pointer-events-none" />

      {/* Top Header Navigation */}
      <header className="relative z-10 border-b border-[#1a1c27] px-4 sm:px-8 py-3.5 flex items-center justify-between bg-[#0c0d14]/80 backdrop-blur">
        <button
          type="button"
          id="btn_back_to_landing"
          onClick={() => navigateTo('LANDING')}
          className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#a2a9bd] hover:text-[#c9a227] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Return to Briefing</span>
        </button>

        <div className="flex items-center gap-2.5">
          <HexagonLogo size={24} color="#c9a227" />
          <span className="font-serif tracking-widest text-sm text-[#e5e7eb] font-semibold">
            CHAINQUEST
          </span>
          <span className="hidden sm:inline-block text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-[#1c1e2b] text-[#c9a227] border border-[#2d3145]">
            Dynamic Assembly
          </span>
        </div>

        <button
          type="button"
          id="btn_open_gm_portal"
          onClick={() => navigateTo('ADMIN_AUTH')}
          className="text-xs uppercase tracking-widest text-[#666c80] hover:text-[#c9a227] transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <Lock className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Tournament Director</span>
        </button>
      </header>

      {/* Main Container */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6 my-6">
        <div className="w-full max-w-2xl bg-[#10121c] border border-[#232638] rounded-2xl p-6 sm:p-8 shadow-2xl relative">
          {/* Subtle gold accent top border */}
          <div className="absolute top-0 left-8 right-8 h-[2px] bg-gradient-to-r from-transparent via-[#c9a227] to-transparent opacity-70" />

          {/* Title Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#181b2a] border border-[#2a2d42] mb-3 text-[#c9a227] shadow-inner">
              {mode === 'FOUND' ? <Crown className="w-6 h-6" /> : mode === 'JOIN' ? <Users className="w-6 h-6" /> : <KeyRound className="w-6 h-6" />}
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#f3f4f6] tracking-wide">
              {mode === 'FOUND' && 'Charter Sovereign Nation'}
              {mode === 'JOIN' && 'Join Sovereign Delegation'}
              {mode === 'LOGIN' && 'Delegate Reconnection'}
            </h1>
            <p className="text-xs text-[#7f889e] mt-1.5 leading-relaxed max-w-lg mx-auto">
              {mode === 'FOUND' && 'Register as the founding Prime Minister. Name your nation, establish its official identifier, and receive the ministerial invite code.'}
              {mode === 'JOIN' && 'Enter your Prime Minister’s secure nation join code to join the delegation and be appointed to a ministerial portfolio.'}
              {mode === 'LOGIN' && 'Resume your active constitutional session or restore your credentialed ministerial portfolio.'}
            </p>

            {/* Authoritative Nation Registration Counter */}
            <div className="mt-3.5 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141624] border border-[#24283c] text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-[#c9a227] animate-pulse" />
              <span className="text-[#a5b0cc]">
                Nations Registered: <strong className="text-[#f3f4f6]">{nationsSummary?.totalNations ?? 0}</strong>
              </span>
              <span className="text-[10px] text-emerald-400 font-bold px-1.5 py-0.5 bg-emerald-500/10 rounded border border-emerald-500/20">
                UNLIMITED REGISTRATION
              </span>
            </div>
          </div>

          {/* Mode Navigation Tabs */}
          <div className="flex bg-[#0b0c13] p-1.5 rounded-xl border border-[#1d202f] mb-6 gap-1">
            <button
              type="button"
              id="tab_mode_found"
              onClick={() => { setMode('FOUND'); setLocalError(null); }}
              className={`flex-1 py-2.5 px-3 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                mode === 'FOUND'
                  ? 'bg-[#181a29] text-[#c9a227] shadow-sm border border-[#2b2e45]'
                  : 'text-[#6d748a] hover:text-[#a5adcc]'
              }`}
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Found Nation (PM)</span>
            </button>

            <button
              type="button"
              id="tab_mode_join"
              onClick={() => { setMode('JOIN'); setLocalError(null); }}
              className={`flex-1 py-2.5 px-3 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                mode === 'JOIN'
                  ? 'bg-[#181a29] text-[#c9a227] shadow-sm border border-[#2b2e45]'
                  : 'text-[#6d748a] hover:text-[#a5adcc]'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Join Delegation</span>
            </button>

            <button
              type="button"
              id="tab_mode_login"
              onClick={() => { setMode('LOGIN'); setLocalError(null); }}
              className={`flex-1 py-2.5 px-3 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                mode === 'LOGIN'
                  ? 'bg-[#181a29] text-[#c9a227] shadow-sm border border-[#2b2e45]'
                  : 'text-[#6d748a] hover:text-[#a5adcc]'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Returning Sign In</span>
            </button>
          </div>

          {/* Error Banner */}
          {(localError || authError) && (
            <div className="mb-5 p-3.5 bg-[#261215] border border-[#522126] text-[#ff8080] rounded-xl text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{localError || authError}</span>
            </div>
          )}

          {/* ----------------- MODE 1: FOUND NATION (PRIME MINISTER) ----------------- */}
          {mode === 'FOUND' && (
            <div>
              <form onSubmit={handleFoundNation} className="space-y-5">
                  {/* Step 1: Prime Minister Identity */}
                  <div className="bg-[#141624] border border-[#25283d] rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs border-b border-[#202336] pb-2">
                      <span className="font-serif font-bold text-[#f3f4f6] uppercase tracking-wider flex items-center gap-1.5">
                        <Crown className="w-3.5 h-3.5 text-[#c9a227]" />
                        <span>1. Prime Minister Identity (Founder)</span>
                      </span>
                      <span className="text-[10px] text-[#78839d] font-mono">Role: Prime Minister</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor={pmNameInputId} className="block text-[11px] uppercase tracking-wider text-[#798399] font-medium mb-1">
                          Full Delegate Name *
                        </label>
                        <input
                          id={pmNameInputId}
                          type="text"
                          required
                          value={pmName}
                          onChange={(e) => setPmName(e.target.value)}
                          placeholder="e.g. Katherine Vance"
                          className="w-full bg-[#0c0d15] border border-[#25283c] rounded-lg px-3 py-2 text-sm text-[#f1f3f9] placeholder-[#444a5e] focus:outline-none focus:border-[#c9a227] transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-[#798399] font-medium mb-1">
                          Contact Identifier (Optional)
                        </label>
                        <input
                          type="text"
                          value={pmContact}
                          onChange={(e) => setPmContact(e.target.value)}
                          placeholder="e.g. katherine@diplomacy.gov"
                          className="w-full bg-[#0c0d15] border border-[#25283c] rounded-lg px-3 py-2 text-sm text-[#f1f3f9] placeholder-[#444a5e] focus:outline-none focus:border-[#c9a227] transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Step 2: Sovereign Nation Profile */}
                  <div className="bg-[#141624] border border-[#25283d] rounded-xl p-4 space-y-4">
                    <div className="flex items-center justify-between text-xs border-b border-[#202336] pb-2">
                      <span className="font-serif font-bold text-[#f3f4f6] uppercase tracking-wider flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-[#c9a227]" />
                        <span>2. Sovereign Nation Charter</span>
                      </span>
                      <span className="text-[10px] text-[#78839d] font-mono">Uniqueness Validated</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label htmlFor={nameInputId} className="block text-[11px] uppercase tracking-wider text-[#798399] font-medium mb-1 flex items-center justify-between">
                          <span>Sovereign Nation Name *</span>
                          {nationName.trim() && (
                            <span className="text-[10px] font-mono">
                              {isValidating ? (
                                <span className="text-[#8e98b0]">Checking...</span>
                              ) : nameAvailable === true ? (
                                <span className="text-emerald-400 flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3" /> Available
                                </span>
                              ) : nameAvailable === false ? (
                                <span className="text-rose-400">Name already taken</span>
                              ) : null}
                            </span>
                          )}
                        </label>
                        <input
                          id={nameInputId}
                          type="text"
                          required
                          value={nationName}
                          onChange={(e) => setNationName(e.target.value)}
                          placeholder="e.g. Republic of Solaris"
                          className={`w-full bg-[#0c0d15] border rounded-lg px-3 py-2 text-sm text-[#f1f3f9] placeholder-[#444a5e] focus:outline-none transition-all ${
                            nameAvailable === false 
                              ? 'border-rose-500 focus:border-rose-500' 
                              : 'border-[#25283c] focus:border-[#c9a227]'
                          }`}
                        />
                      </div>

                      <div>
                        <label htmlFor={codeInputId} className="block text-[11px] uppercase tracking-wider text-[#798399] font-medium mb-1 flex items-center justify-between">
                          <span>Nation Code *</span>
                          {nationCode.trim() && (
                            <span className="text-[10px] font-mono">
                              {codeAvailable === true ? (
                                <span className="text-emerald-400">OK</span>
                              ) : codeAvailable === false ? (
                                <span className="text-rose-400">Taken</span>
                              ) : null}
                            </span>
                          )}
                        </label>
                        <input
                          id={codeInputId}
                          type="text"
                          required
                          maxLength={6}
                          value={nationCode}
                          onChange={(e) => setNationCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                          placeholder="e.g. SOL"
                          className={`w-full bg-[#0c0d15] border rounded-lg px-3 py-2 text-sm text-[#f1f3f9] font-mono uppercase tracking-wider placeholder-[#444a5e] focus:outline-none transition-all ${
                            codeAvailable === false 
                              ? 'border-rose-500 focus:border-rose-500' 
                              : 'border-[#25283c] focus:border-[#c9a227]'
                          }`}
                        />
                        <span className="text-[10px] text-[#555c70] mt-0.5 block font-mono">2-6 letters/numbers</span>
                      </div>
                    </div>

                    {/* Emblem Selection Grid */}
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#798399] font-medium mb-2">
                        National Emblem & Sovereign Crest
                      </label>
                      <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
                        {EMBLEM_PRESETS.map((emb) => {
                          const isSelected = selectedEmblem === emb.symbol;
                          return (
                            <button
                              key={emb.id}
                              type="button"
                              onClick={() => setSelectedEmblem(emb.symbol)}
                              title={emb.label}
                              className={`p-2 rounded-lg text-xl flex items-center justify-center transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-[#222538] border border-[#c9a227] shadow-md ring-1 ring-[#c9a227]/30 scale-105'
                                  : 'bg-[#0c0d15] border border-[#1e2133] hover:bg-[#181b29]'
                              }`}
                            >
                              {emb.symbol}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Preset Inspiration Pills */}
                    <div className="pt-2 border-t border-[#1d2030] flex items-center gap-2 overflow-x-auto text-[11px]">
                      <span className="text-[#646c82] shrink-0 font-mono text-[10px]">Inspiration:</span>
                      {[
                        { name: 'Republic of Solaris', code: 'SOL', emblem: '☀️' },
                        { name: 'Commonwealth of Zephyr', code: 'ZEPH', emblem: '🦅' },
                        { name: 'Aurelia Dominion', code: 'AUR', emblem: '👑' },
                        { name: 'Ironland Coalition', code: 'IRON', emblem: '⚙️' },
                      ].map((preset) => (
                        <button
                          key={preset.code}
                          type="button"
                          onClick={() => applyPresetInspiration(preset.name, preset.code, preset.emblem)}
                          className="px-2 py-0.5 rounded bg-[#0b0c13] hover:bg-[#1b1e2c] border border-[#1f2235] text-[#8e98b0] hover:text-[#f3f4f6] shrink-0 transition-all font-mono"
                        >
                          {preset.emblem} {preset.name}
                        </button>
                      ))}
                    </div>

                    {/* Live Preview Card */}
                    <div className="p-3 rounded-lg bg-[#0c0d15] border border-[#1f2235] flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="text-2xl p-2 bg-[#171926] rounded-lg border border-[#2b2e45]">
                          {selectedEmblem}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-serif font-bold text-[#f3f4f6]">
                              {nationName.trim() || 'Untitled Sovereign Nation'}
                            </span>
                            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#181a28] text-[#c9a227] border border-[#2f334a]">
                              {nationCode.trim() || 'CODE'}
                            </span>
                          </div>
                          <div className="text-[10px] text-[#717a92] mt-0.5">
                            Prime Minister: <span className="text-[#d8dde8]">{pmName.trim() || 'Awaiting Delegate'}</span>
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-[#c9a227] bg-[#c9a227]/10 px-2 py-1 rounded border border-[#c9a227]/20">
                        3 Seats to Appoint
                      </span>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    id="btn_charter_nation_submit"
                    disabled={isAuthLoading || nameAvailable === false || codeAvailable === false}
                    className="w-full py-3.5 px-4 bg-gradient-to-r from-[#c9a227] to-[#e4be42] text-[#0a0a0f] font-semibold text-sm rounded-xl hover:brightness-110 active:brightness-95 transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#c9a227]/15 disabled:opacity-50 cursor-pointer"
                  >
                    {isAuthLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-[#0a0a0f] border-t-transparent rounded-full animate-spin" />
                        <span>Chartering Sovereign Nation & Seating Prime Minister...</span>
                      </div>
                    ) : (
                      <>
                        <Crown className="w-4 h-4" />
                        <span>Charter Sovereign Nation & Take Prime Minister Seat</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
            </div>
          )}

          {/* ----------------- MODE 2: JOIN DELEGATION (MINISTER) ----------------- */}
          {mode === 'JOIN' && (
            <form onSubmit={handleJoinDelegation} className="space-y-5">
              <div className="bg-[#141624] border border-[#25283d] rounded-xl p-4 space-y-4">
                <div className="flex items-center gap-2 text-xs border-b border-[#202336] pb-2 text-[#c9a227] font-serif font-bold uppercase tracking-wider">
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Enter Sovereign Join Credentials</span>
                </div>

                <div>
                  <label htmlFor={joinCodeInputId} className="block text-[11px] uppercase tracking-wider text-[#798399] font-medium mb-1">
                    Nation Invite / Join Code *
                  </label>
                  <input
                    id={joinCodeInputId}
                    type="text"
                    required
                    maxLength={10}
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    placeholder="e.g. SOL"
                    className="w-full bg-[#0c0d15] border border-[#25283c] rounded-lg px-3.5 py-2.5 text-base text-[#f1f3f9] font-mono tracking-widest uppercase placeholder-[#444a5e] focus:outline-none focus:border-[#c9a227] transition-all"
                  />
                  <p className="text-[10px] text-[#636b80] mt-1 leading-relaxed">
                    Obtain this short code from your team’s Prime Minister who chartered the nation.
                  </p>
                </div>

                <div>
                  <label htmlFor={teammateNameInputId} className="block text-[11px] uppercase tracking-wider text-[#798399] font-medium mb-1">
                    Your Full Delegate Name *
                  </label>
                  <input
                    id={teammateNameInputId}
                    type="text"
                    required
                    value={teammateName}
                    onChange={(e) => setTeammateName(e.target.value)}
                    placeholder="e.g. Dr. Julian Croft"
                    className="w-full bg-[#0c0d15] border border-[#25283c] rounded-lg px-3.5 py-2.5 text-sm text-[#f1f3f9] placeholder-[#444a5e] focus:outline-none focus:border-[#c9a227] transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#798399] font-medium mb-1">
                    Contact Identifier (Optional)
                  </label>
                  <input
                    type="text"
                    value={teammateContact}
                    onChange={(e) => setTeammateContact(e.target.value)}
                    placeholder="e.g. j.croft@health.gov"
                    className="w-full bg-[#0c0d15] border border-[#25283c] rounded-lg px-3.5 py-2.5 text-sm text-[#f1f3f9] placeholder-[#444a5e] focus:outline-none focus:border-[#c9a227] transition-all"
                  />
                </div>
              </div>

              {/* Protocol info note */}
              <div className="bg-[#151724] border border-[#25283d] rounded-lg p-3.5 flex items-start gap-3">
                <Shield className="w-4 h-4 text-[#c9a227] shrink-0 mt-0.5" />
                <div className="text-[11px] leading-relaxed text-[#949eb5]">
                  <span className="text-[#e2e8f0] font-semibold">Portfolio Assignment:</span>{' '}
                  Upon entering the nation lobby, your Prime Minister can appoint you to one of the 3 ministerial seats: Finance Minister, Health & Environment Minister, or Infrastructure & Transport Minister.
                </div>
              </div>

              <button
                type="submit"
                id="btn_join_delegation_submit"
                disabled={isAuthLoading}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-[#c9a227] to-[#e4be42] text-[#0a0a0f] font-semibold text-sm rounded-xl hover:brightness-110 active:brightness-95 transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#c9a227]/15 disabled:opacity-50 cursor-pointer"
              >
                {isAuthLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-[#0a0a0f] border-t-transparent rounded-full animate-spin" />
                    <span>Verifying Nation Code & Admitting to Cabinet...</span>
                  </div>
                ) : (
                  <>
                    <Users className="w-4 h-4" />
                    <span>Join Sovereign Delegation</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* ----------------- MODE 3: RETURNING DELEGATE (LOGIN) ----------------- */}
          {mode === 'LOGIN' && (
            <form onSubmit={handleReturningLogin} className="space-y-5">
              <div className="bg-[#141624] border border-[#25283d] rounded-xl p-4 space-y-3">
                <label htmlFor={loginInputId} className="block text-[11px] uppercase tracking-wider text-[#798399] font-medium mb-1">
                  Registered Delegate Name or Token Identifier *
                </label>
                <input
                  id={loginInputId}
                  type="text"
                  required
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  placeholder="Enter your exact delegate name"
                  className="w-full bg-[#0c0d15] border border-[#25283c] rounded-lg px-3.5 py-2.5 text-sm text-[#f1f3f9] placeholder-[#444a5e] focus:outline-none focus:border-[#c9a227] transition-all"
                />
                <p className="text-[10px] text-[#636b80] leading-relaxed">
                  Reconnects your existing browser session to your registered sovereign nation seat.
                </p>
              </div>

              <button
                type="submit"
                id="btn_reconnect_submit"
                disabled={isAuthLoading}
                className="w-full py-3 px-4 bg-gradient-to-r from-[#c9a227] to-[#e4be42] text-[#0a0a0f] font-semibold text-sm rounded-xl hover:brightness-110 active:brightness-95 transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#c9a227]/15 disabled:opacity-50 cursor-pointer"
              >
                {isAuthLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-[#0a0a0f] border-t-transparent rounded-full animate-spin" />
                    <span>Authenticating Constitutional Session...</span>
                  </div>
                ) : (
                  <>
                    <span>Authenticate Session</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#1a1c27] py-4 px-6 text-center text-[11px] text-[#4d5366] font-mono">
        Sovereign Protocol • ChainQuest Dynamic Multiplayer Architecture 2026 • Port 3000 Active
      </footer>
    </div>
  );
};
