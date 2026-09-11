// Regal Sovereign Audio Synthesizer using Web Audio API
// Produces a rich, dignified harmonic chime when sovereign clock advances phases

class SovereignSoundManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  constructor() {
    // Check saved preference
    try {
      const saved = localStorage.getItem('cq_sound_muted');
      if (saved !== null) {
        this.isMuted = saved === 'true';
      }
    } catch {
      // LocalStorage unavailable
    }
  }

  private initContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playRegalChime() {
    if (this.isMuted) return;

    try {
      const ctx = this.initContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      // Majestic regal chord voicing:
      // F#3 (185.00), C#4 (277.18), F#4 (369.99), A#4 (466.16), C#5 (554.37), F#5 (739.99)
      const notes = [
        { freq: 185.00, type: 'triangle' as OscillatorType, vol: 0.12, dur: 3.2 },
        { freq: 277.18, type: 'sine' as OscillatorType, vol: 0.10, dur: 3.0 },
        { freq: 369.99, type: 'sine' as OscillatorType, vol: 0.09, dur: 2.8 },
        { freq: 466.16, type: 'sine' as OscillatorType, vol: 0.08, dur: 2.6 },
        { freq: 554.37, type: 'triangle' as OscillatorType, vol: 0.07, dur: 2.4 },
        { freq: 739.99, type: 'sine' as OscillatorType, vol: 0.05, dur: 2.0 },
      ];

      notes.forEach((note, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = note.type;
        osc.frequency.setValueAtTime(note.freq, now);

        // Stagger onset slightly by 35ms for imperial arpeggiated bloom
        const startTime = now + (index * 0.035);
        const endTime = startTime + note.dur;

        gain.gain.setValueAtTime(0.00001, startTime);
        gain.gain.exponentialRampToValueAtTime(note.vol, startTime + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.00001, endTime);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(endTime);
      });
    } catch {
      // Audio playback safely ignored if browser policy restricts before gesture
    }
  }

  toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    try {
      localStorage.setItem('cq_sound_muted', String(this.isMuted));
    } catch {}
    return this.isMuted;
  }

  getMuted(): boolean {
    return this.isMuted;
  }
}

export const sovereignSound = new SovereignSoundManager();
