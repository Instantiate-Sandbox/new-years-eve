import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => { cleanup(); try { localStorage.clear(); } catch { /* none */ } });
import { toHaveNoViolations } from 'jest-axe';
import { expect } from 'vitest';
expect.extend(toHaveNoViolations);

// Existing suites assume no replay: mark the session as already replayed. Replay tests clear this.
import { beforeEach } from 'vitest';
import { _resetReplayMemory, markReplaySeen } from '../fireworks/replay';
beforeEach(() => { _resetReplayMemory(); markReplaySeen(); });
