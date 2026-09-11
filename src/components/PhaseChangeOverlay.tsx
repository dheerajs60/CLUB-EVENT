import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useGameStore } from '../store/gameStore.js';
import { PHASE_DIRECTIVES } from '../data/phaseDirectives.js';
import { sovereignSound } from '../utils/soundEffects.js';
import { ROLE_LABELS, GamePhase } from '../types.js';
import { 
  Clock, 
  ArrowRight, 
  CheckCircle2, 
  Volume2, 
  VolumeX, 
  X, 
  Sparkles,
  Crown
} from 'lucide-react';

const AUTO_DISMISS_SECONDS = 9;

export const PhaseChangeOverlay: React.FC = () => {
  const { activePhaseTransition, dismissPhaseTransition, currentUser, gameState } = useGameStore();
  const [secondsRemaining, setSecondsRemaining] = useState(AUTO_DISMISS_SECONDS);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(sovereignSound.getMuted());
  const hasPlayedSoundRef = useRef<number | null>(null);

  const transition = activePhaseTransition;
  const phaseInfo = transition ? PHASE_DIRECTIVES[transition.newPhase] : null;

  // Sound chime trigger on new phase transition
  useEffect(() => {
    if (transition && hasPlayedSoundRef.current !== transition.timestamp) {
      hasPlayedSoundRef.current = transition.timestamp;
      setSecondsRemaining(AUTO_DISMISS_SECONDS);
      setIsPaused(false);
      sovereignSound.playRegalChime();
    }
  }, [transition]);

  // Keyboard shortcut listener (Escape or Space to dismiss)
  useEffect(() => {
    if (!transition) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dismissPhaseTransition();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [transition, dismissPhaseTransition]);

  // Auto-dismiss countdown timer
  useEffect(() => {
    if (!transition || isPaused) return;

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          dismissPhaseTransition();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [transition, isPaused, dismissPhaseTransition]);

  if (!transition || !phaseInfo) {
    return null;
  }

  const userRole = currentUser?.role || 'DEFAULT';
  const roleDirective =
    phaseInfo.roleDirectives[userRole] ||
    phaseInfo.roleDirectives['DEFAULT'] ||
    phaseInfo.roleDirectives['PRIME_MINISTER'];

  const previousPhaseInfo = transition.previousPhase
    ? PHASE_DIRECTIVES[transition.previousPhase]
    : null;

  const IconComponent = phaseInfo.icon;
  const progressPercent = ((AUTO_DISMISS_SECONDS - secondsRemaining) / AUTO_DISMISS_SECONDS) * 100;

  const handleToggleSound = () => {
    const muted = sovereignSound.toggleMute();
    setIsMuted(muted);
  };

  return (
    <AnimatePresence>
      <div 
        id="phase_change_overlay_backdrop"
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      >
        {/* Cinematic Backdrop Blur */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          onClick={dismissPhaseTransition}
          className="fixed inset-0 bg-[#040508]/85 backdrop-blur-md"
        />

        {/* Ambient Regal Radial Beam */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.45, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="fixed pointer-events-none w-[700px] h-[700px] rounded-full bg-[radial-gradient(circle,_rgba(201,162,39,0.22)_0%,_rgba(201,162,39,0.04)_50%,_transparent_70%)]"
        />

        {/* Regal Imperial Modal Card */}
        <motion.div
          id="phase_change_dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="phase_dialog_title"
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -12 }}
          transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="relative z-10 w-full max-w-2xl bg-[#090a10] border-2 border-[#c9a227]/40 rounded-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9),0_0_35px_rgba(201,162,39,0.15)] overflow-hidden"
        >
          {/* Top Gold Shimmer Border Line */}
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-[#e5c158] to-transparent" />

          {/* Card Top Filigree Header */}
          <div className="pt-6 px-6 sm:px-8 pb-4 border-b border-[#212330] bg-gradient-to-b from-[#141622] to-[#090a10]">
            <div className="flex items-center justify-between gap-3 mb-2">
              {/* Heraldic Label */}
              <div className="flex items-center gap-2">
                <span className="text-[#c9a227] text-xs">✦</span>
                <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.28em] font-serif font-bold text-[#c9a227]">
                  Authoritative Sovereign Protocol
                </span>
                <span className="text-[#c9a227] text-xs">✦</span>
              </div>

              {/* Auxiliary Controls (Sound & Dismiss) */}
              <div className="flex items-center gap-2">
                <button
                  id="toggle_phase_audio_btn"
                  type="button"
                  onClick={handleToggleSound}
                  title={isMuted ? 'Unmute Regal Chimes' : 'Mute Regal Chimes'}
                  className="p-1.5 rounded-lg bg-[#141624] hover:bg-[#1f2235] text-[#8b93a6] hover:text-[#f3e5ab] transition-colors border border-[#232536]"
                >
                  {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-[#c9a227]" />}
                </button>
                <button
                  id="dismiss_phase_dialog_x_btn"
                  type="button"
                  onClick={dismissPhaseTransition}
                  title="Dismiss Overlay (Esc)"
                  className="p-1.5 rounded-lg bg-[#141624] hover:bg-[#1f2235] text-[#8b93a6] hover:text-slate-100 transition-colors border border-[#232536]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Previous Phase -> New Phase Breadcrumb */}
            {previousPhaseInfo && (
              <div className="flex items-center gap-2 text-xs font-mono text-[#6c748c] mb-3">
                <span className="line-through opacity-70">{previousPhaseInfo.romanNumeral}</span>
                <ArrowRight className="w-3 h-3 text-[#c9a227]" />
                <span className="text-[#e5c158] font-bold tracking-wider">{phaseInfo.romanNumeral} COMMENCED</span>
              </div>
            )}

            {/* Hero Phase Identity */}
            <div className="flex items-start gap-4 sm:gap-5 mt-1">
              {/* Crest Icon Frame */}
              <div className="relative shrink-0 p-3.5 sm:p-4 rounded-xl bg-gradient-to-br from-[#1c1d2e] to-[#0c0d15] border border-[#c9a227]/40 shadow-[0_0_20px_rgba(201,162,39,0.2)] text-[#e5c158]">
                <IconComponent className="w-7 h-7 sm:w-8 sm:h-8" />
                <div className="absolute -bottom-1 -right-1 p-0.5 bg-[#090a10] rounded-full">
                  <Crown className="w-3.5 h-3.5 text-[#c9a227]" />
                </div>
              </div>

              {/* Title & Roman Numeral */}
              <div className="flex-1 min-w-0">
                <div className="inline-block px-2.5 py-0.5 mb-1.5 rounded text-[10px] font-mono font-bold tracking-widest uppercase border bg-[#141624] text-[#c9a227] border-[#c9a227]/30">
                  {phaseInfo.romanNumeral}
                </div>
                <h2 
                  id="phase_dialog_title"
                  className="text-lg sm:text-2xl font-bold font-serif-heading text-[#f3e5ab] leading-snug tracking-wide"
                >
                  {phaseInfo.name}
                </h2>
                <p className="text-xs sm:text-sm text-[#9da6bc] mt-0.5 font-sans">
                  {phaseInfo.subtitle}
                </p>
              </div>
            </div>
          </div>

          {/* Body Content */}
          <div className="p-6 sm:p-8 space-y-5 max-h-[60vh] overflow-y-auto">
            {/* Imperial Mandate Proclamation */}
            <div className="p-4 rounded-xl bg-[#11131c] border-l-4 border-[#c9a227] border-y border-r border-[#202230] shadow-inner">
              <div className="flex items-center gap-2 mb-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#c9a227]" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#c9a227] font-mono">
                  Imperial Council Directive
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#d4d9e6] leading-relaxed font-serif">
                "{phaseInfo.imperialMandate}"
              </p>
            </div>

            {/* Strategic Priorities */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#8b93a6] font-mono mb-2.5 flex items-center gap-1.5">
                <span>National Sovereign Priorities</span>
                <span className="text-[10px] text-[#5c6377]">({phaseInfo.durationLabel})</span>
              </h3>
              <div className="space-y-2">
                {phaseInfo.corePriorities.map((priority, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-2.5 rounded-lg bg-[#0e1018] border border-[#1d1f2b] text-xs text-[#b8c0d4] leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#c9a227] shrink-0 mt-0.5" />
                    <span>{priority}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Ministerial Executive Directive (Personalized to User Role) */}
            {currentUser && !currentUser.isGm && (
              <div className="p-3.5 rounded-xl bg-gradient-to-r from-[#171926] to-[#12131f] border border-[#c9a227]/30 shadow-sm">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <Crown className="w-3.5 h-3.5 text-[#c9a227]" />
                    <span className="text-[11px] font-bold font-serif-heading text-[#f3e5ab]">
                      Portfolio Mandate: {ROLE_LABELS[currentUser.role]}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-[#8b93a6] uppercase tracking-wider">
                    Assigned Portfolio
                  </span>
                </div>
                <p className="text-xs text-[#c5cde0] leading-relaxed">
                  {roleDirective}
                </p>
              </div>
            )}

            {/* Clock & Sync Status */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[#788199] pt-2 border-t border-[#1d1f2b]">
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#c9a227]" />
                <span>
                  Authoritative Clock Active: {phaseInfo.durationMinutes}:00 Assigned
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Synchronized with Server Authority
              </span>
            </div>
          </div>

          {/* Footer & Dismissal Action */}
          <div className="p-4 sm:p-5 bg-[#0e1017] border-t border-[#202230] flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* Auto-Dismiss Indicator */}
            <div className="w-full sm:w-auto flex items-center gap-2 text-xs font-mono text-[#6c748c]">
              <div className="w-20 h-1.5 bg-[#1b1d2a] rounded-full overflow-hidden shrink-0">
                <div 
                  className="h-full bg-gradient-to-r from-[#c9a227] to-[#f3e5ab] transition-all duration-1000 ease-linear"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span className="text-[11px] whitespace-nowrap">
                {isPaused ? 'Timer Paused (Hovered)' : `Auto-dismiss in ${secondsRemaining}s`}
              </span>
            </div>

            {/* Enter / Acknowledge Button */}
            <button
              id="acknowledge_phase_mandate_btn"
              type="button"
              onClick={dismissPhaseTransition}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#c9a227] to-[#b38e1e] hover:from-[#dcb538] hover:to-[#c9a227] text-[#090a10] font-serif-heading font-bold text-xs uppercase tracking-widest transition-all shadow-[0_0_20px_rgba(201,162,39,0.3)] hover:shadow-[0_0_25px_rgba(201,162,39,0.5)] active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <span>Acknowledge Sovereign Decree</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
