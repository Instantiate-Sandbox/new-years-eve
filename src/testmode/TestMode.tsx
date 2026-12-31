import { useState } from 'react';
import { useClockControl, useNow } from '../clock/ClockProvider';
import { getBoundaries } from '../timeline';
import { TestModeButton } from './TestModeButton';
import { CodePrompt } from './CodePrompt';
import { TestPanel } from './TestPanel';

export function TestMode() {
  const [stage, setStage] = useState<'closed' | 'prompt' | 'panel'>('closed');
  const { setOverride } = useClockControl();
  const now = useNow();
  return (
    <div className="testmode">
      {stage === 'closed' && <TestModeButton onClick={() => setStage('prompt')} />}
      {stage === 'prompt' && (
        <CodePrompt
          onCancel={() => setStage('closed')}
          onSuccess={() => {
            const min = getBoundaries().noon.getTime();
            const max = new Date(2027, 0, 1, 1, 0, 0).getTime();
            setOverride(new Date(Math.min(max, Math.max(min, now.getTime()))));
            setStage('panel');
          }}
        />
      )}
      {stage === 'panel' && <TestPanel onExit={() => setStage('closed')} />}
    </div>
  );
}
