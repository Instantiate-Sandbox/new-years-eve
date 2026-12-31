import { render, screen, act, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { ClockProvider } from '../clock/ClockProvider';
import { AudioProvider } from './AudioProvider';
import { SoundButton } from '../components/SoundButton';
import { MiniPlayer } from '../components/MiniPlayer';
import { pickTrack } from './schedule';
import { tracks, type Track } from '../content/tracks';

const mk = (id: string, playlist: Track['playlist']): Track => ({
  id, title: `T-${id}`, artist: `A-${id}`, src: `audio/${id}.mp3`, licence: 'CC0',
  attribution: 'x', sourceUrl: `https://example.org/${id}`, playlist,
});
const fixtures = [mk('f1', 'family'), mk('m1', 'midnight'), mk('i1', 'indigenous')];
const L = 600000;

describe('pickTrack', () => {
  it('family never gives indigenous', () => {
    for (let o = 0; o < 180000; o += 10000) {
      const t = pickTrack('family', o, 180000, fixtures);
      expect(t?.playlist).toBe('family');
    }
  });
  it('midnight indigenous only in the middle third', () => {
    expect(pickTrack('midnight', 199999, L, fixtures)?.playlist).toBe('midnight');
    expect(pickTrack('midnight', 200000, L, fixtures)?.playlist).toBe('indigenous');
    expect(pickTrack('midnight', 399999, L, fixtures)?.playlist).toBe('indigenous');
    expect(pickTrack('midnight', 400000, L, fixtures)?.playlist).toBe('midnight');
  });
  it('null with no tracks', () => expect(pickTrack('family', 0, 1000, [])).toBeNull());
});

describe('tracks data', () => {
  const credits = readFileSync('CREDITS.md', 'utf8');
  it('licences and attribution valid', () => {
    for (const t of tracks) {
      expect(['CC0', 'CC-BY']).toContain(t.licence);
      expect(t.attribution.length).toBeGreaterThan(0);
    }
  });
  it('every track is credited in CREDITS.md', () => {
    for (const t of tracks) {
      expect(credits).toContain(t.title);
      expect(credits).toContain(t.artist);
      expect(credits).toContain(t.sourceUrl);
    }
  });
});

function Harness() {
  return (
    <ClockProvider>
      <AudioProvider tracks={fixtures}>
        <SoundButton /><MiniPlayer />
      </AudioProvider>
    </ClockProvider>
  );
}

describe('audio UI', () => {
  let play: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
    vi.setSystemTime(new Date(2026, 11, 31, 21, 1));
    play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  });
  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

  it('does not play until enabled; then shows the player', async () => {
    render(<Harness />);
    expect(play).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('Tap to start sound'));
    await act(async () => {});
    expect(play).toHaveBeenCalled();
    expect(screen.queryByText('Tap to start sound')).toBeNull();
    expect(screen.getByText('T-f1')).toBeInTheDocument();
    expect(screen.getByText(/A-f1/)).toBeInTheDocument();
    expect(screen.getByText(/CC0/)).toBeInTheDocument();
  });
  it('shows a message and keeps going when play is rejected', async () => {
    play.mockRejectedValue(new Error('blocked'));
    render(<Harness />);
    fireEvent.click(screen.getByText('Tap to start sound'));
    await act(async () => {});
    expect(screen.getByRole('status')).toHaveTextContent(/continues without sound/);
    expect(screen.getByRole('button', { name: 'Mute' })).toBeInTheDocument();
  });
  it('no button outside shows', () => {
    vi.setSystemTime(new Date(2026, 11, 31, 15));
    render(<Harness />);
    expect(screen.queryByText('Tap to start sound')).toBeNull();
  });
});
