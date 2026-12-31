import { describe, it, expect, vi, afterEach } from 'vitest';
import { createFireworkSound } from './sound';

const node = () => { const n: Record<string, unknown> = { connect: vi.fn(() => n), start: vi.fn(), stop: vi.fn(), gain: { value: 0, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn() }, frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }, getChannelData: () => new Float32Array(10) }; return n; };
const mockCtx = () => {
  const oscs: ReturnType<typeof node>[] = [];
  const ctx = {
    currentTime: 0, sampleRate: 100, destination: {},
    createGain: vi.fn(node), createOscillator: vi.fn(() => { const o = node(); oscs.push(o); return o; }),
    createBuffer: vi.fn(() => node()), createBufferSource: vi.fn(node),
  };
  return { ctx: ctx as unknown as AudioContext, raw: ctx, oscs };
};
afterEach(() => vi.unstubAllGlobals());

describe('createFireworkSound', () => {
  it('creates and starts nodes', () => {
    const { ctx, oscs } = mockCtx();
    createFireworkSound(() => ctx).play('peony', 1);
    expect(oscs.length).toBeGreaterThan(0);
    oscs.forEach((o) => expect(o.start).toHaveBeenCalled());
  });
  it('crackle also uses a noise buffer', () => {
    const { ctx, raw } = mockCtx();
    createFireworkSound(() => ctx).play('crackle', 1);
    expect(raw.createBufferSource).toHaveBeenCalled();
  });
  it('is a silent no-op without a context', () => {
    expect(() => createFireworkSound(() => null).play('ring', 1)).not.toThrow();
    expect(() => createFireworkSound(() => { throw new Error('x'); }).play('ring', 1)).not.toThrow();
  });
});

