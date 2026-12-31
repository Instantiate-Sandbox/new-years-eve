import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { createFireworkSound } from './sound';
import { ClockProvider } from '../clock/ClockProvider';
import { AudioProvider, useAudio } from '../audio/AudioProvider';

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

function Probe() {
  const a = useAudio();
  return <><button onClick={a.enable}>on</button><button onClick={a.toggleMute}>mute</button><span data-testid="fs">{a.fireworkSound ? 'yes' : 'no'}</span></>;
}
describe('AudioProvider.fireworkSound', () => {
  it('is null until enabled and when muted', () => {
    const { ctx } = mockCtx();
    vi.stubGlobal('AudioContext', vi.fn(() => ctx));
    render(<ClockProvider><AudioProvider><Probe /></AudioProvider></ClockProvider>);
    expect(screen.getByTestId('fs')).toHaveTextContent('no');
    fireEvent.click(screen.getByText('on'));
    expect(screen.getByTestId('fs')).toHaveTextContent('yes');
    fireEvent.click(screen.getByText('mute'));
    expect(screen.getByTestId('fs')).toHaveTextContent('no');
  });
  it('still works without AudioContext', () => {
    render(<ClockProvider><AudioProvider><Probe /></AudioProvider></ClockProvider>);
    fireEvent.click(screen.getByText('on'));
    expect(screen.getByTestId('fs')).toHaveTextContent('yes');
  });
});
