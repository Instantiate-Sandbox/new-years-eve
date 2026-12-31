import { useState, type FormEvent } from 'react';

export const TEST_CODE = 'NYE2026';

export function CodePrompt({ onSuccess, onCancel }: { onSuccess: () => void; onCancel: () => void }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (code.trim() === TEST_CODE) onSuccess();
    else setError(true);
  };
  return (
    <form className="testmode-prompt" onSubmit={submit} onKeyDown={(e) => e.key === 'Escape' && onCancel()}>
      <label>
        Test code
        <input autoFocus value={code} onChange={(e) => { setCode(e.target.value); setError(false); }} autoComplete="off" />
      </label>
      <button type="submit">Enter</button>
      <button type="button" onClick={onCancel}>Cancel</button>
      {error && <p role="alert">Incorrect code.</p>}
    </form>
  );
}
