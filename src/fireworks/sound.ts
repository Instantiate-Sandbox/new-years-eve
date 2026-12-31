import type { Launch } from './script';

const MASTER = 0.2; // master gain ceiling (<= 0.25), mixed under the music tracks

/** `at` is the audio-clock time the launch whistle starts; `dest` is where to connect (defaults to the speakers). */
export type FireworkSound = { play(kind: Launch['kind'], size: number, at?: number, dest?: AudioNode): void };

/** Synthesised launch/burst sounds. A silent no-op whenever no AudioContext is available. */
export function createFireworkSound(getCtx: () => AudioContext | null): FireworkSound {
  return {
    play(kind, size, at, dest) {
      let ctx: AudioContext | null = null;
      try { ctx = getCtx(); } catch { ctx = null; }
      if (!ctx) return;
      try {
        const t0 = at ?? ctx.currentTime;
        const master = ctx.createGain();
        master.gain.value = MASTER * Math.min(1, 0.5 + size * 0.4);
        master.connect(dest ?? ctx.destination);

        const thump = ctx.createOscillator();
        const tg = ctx.createGain();
        thump.type = 'sine';
        thump.frequency.setValueAtTime(110, t0 + 0.5);
        thump.frequency.exponentialRampToValueAtTime(38, t0 + 0.9);
        tg.gain.setValueAtTime(0.0001, t0 + 0.5);
        tg.gain.exponentialRampToValueAtTime(1, t0 + 0.52);
        tg.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.0);
        thump.connect(tg).connect(master);
        thump.start(t0 + 0.5);
        thump.stop(t0 + 1.05);

        if (kind === 'crackle' || kind === 'chrysanthemum' || kind === 'willow') {
          const len = Math.floor(ctx.sampleRate * 0.6);
          const buf = ctx.createBuffer(1, len, ctx.sampleRate);
          const d = buf.getChannelData(0);
          for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.15 ? 1 : 0) * (1 - i / len);
          const src = ctx.createBufferSource();
          const ng = ctx.createGain();
          ng.gain.value = 0.5;
          src.buffer = buf;
          src.connect(ng).connect(master);
          src.start(t0 + 0.55);
        }

        const whistle = ctx.createOscillator();
        const wg = ctx.createGain();
        whistle.type = 'sine';
        whistle.frequency.setValueAtTime(500, t0);
        whistle.frequency.exponentialRampToValueAtTime(1800, t0 + 0.5);
        wg.gain.setValueAtTime(0.08, t0);
        wg.gain.linearRampToValueAtTime(0.0001, t0 + 0.5);
        whistle.connect(wg).connect(master);
        whistle.start(t0);
        whistle.stop(t0 + 0.5);
      } catch {
        /* sound is a nicety; never break the show */
      }
    },
  };
}
