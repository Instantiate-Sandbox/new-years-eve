
/** How far ahead (in audio seconds) notes are handed to the audio clock. */
export const LOOKAHEAD_S = 4;
export const PAD_MS = 8000;
export const ARP_MS = 500;

/**
 * One timeline for the whole show: show time t (ms since the show started) maps to the audio clock as
 * `base + (t - offset) / 1000 / rate`. Music and bangs both use it, so they cannot drift apart.
 */
export function createTimeline(ctx: AudioContext, offsetMs: number, rate: number) {
  const base = ctx.currentTime + 0.1;
  const r = Math.max(rate, 0.01);
  return {
    offsetMs, rate,
    audioAt: (tMs: number) => base + (tMs - offsetMs) / 1000 / r,
    /** Show time (ms) that the audio clock is at now. */
    expected: () => offsetMs + (ctx.currentTime - base) * 1000 * r,
    /** Show time (ms) up to which notes should already be scheduled. */
    horizon: () => offsetMs + (ctx.currentTime + LOOKAHEAD_S - base) * 1000 * r,
  };
}
export type Timeline = ReturnType<typeof createTimeline>;

export type Note = { t: number; dur: number; freq: number; gain: number; type: OscillatorType };

const CHORDS = [
  [261.63, 329.63, 392.0], // C
  [220.0, 261.63, 329.63], // Am
  [174.61, 261.63, 349.23], // F
  [196.0, 293.66, 392.0], // G
];
const ARP = [523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 659.25];

/** Deterministic notes with show time in [fromMs, toMs): a slow pad plus a gentle arpeggio, all from the index. */
export function musicNotes(show: 'family' | 'midnight', fromMs: number, toMs: number, lengthMs: number): Note[] {
  const out: Note[] = [];
  const end = Math.min(toMs, lengthMs);
  const arpGain = show === 'midnight' ? 0.1 : 0.07;
  for (let k = Math.max(0, Math.ceil(fromMs / PAD_MS)); k * PAD_MS < end; k++) {
    for (const f of CHORDS[k % CHORDS.length]) out.push({ t: k * PAD_MS, dur: PAD_MS / 1000 + 0.6, freq: f / 2, gain: 0.05, type: 'triangle' });
  }
  for (let k = Math.max(0, Math.ceil(fromMs / ARP_MS)); k * ARP_MS < end; k++) {
    const f = ARP[k % ARP.length];
    out.push({ t: k * ARP_MS, dur: 0.7, freq: f, gain: arpGain, type: 'sine' });
  }
  return out.sort((a, b) => a.t - b.t);
}

/** Schedules music on the show timeline. Call `advance()` regularly; `stop()` silences what is queued. */
export function scheduleMusic(ctx: AudioContext, tl: Timeline, show: 'family' | 'midnight', lengthMs: number, destination: AudioNode) {
  let cursor = tl.offsetMs;
  const bus = ctx.createGain();
  bus.gain.value = 0.8;
  bus.connect(destination);
  return {
    advance() {
      const to = tl.horizon();
      if (to <= cursor) return;
      for (const n of musicNotes(show, cursor, to, lengthMs)) {
        const at = tl.audioAt(n.t);
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = n.type;
        o.frequency.value = n.freq;
        g.gain.setValueAtTime(0.0001, at);
        g.gain.linearRampToValueAtTime(n.gain, at + Math.min(0.4, n.dur / 4));
        g.gain.linearRampToValueAtTime(0.0001, at + n.dur);
        o.connect(g).connect(bus);
        o.start(at);
        o.stop(at + n.dur + 0.05);
      }
      cursor = to;
    },
    stop() {
      try { bus.gain.value = 0; bus.disconnect(); } catch { /* already gone */ }
    },
  };
}

