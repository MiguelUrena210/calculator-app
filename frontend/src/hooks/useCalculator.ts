import { useCallback, useEffect, useRef, useState } from 'react';
import { calculate } from '../services/api';
import { initial, press, type Run } from '../utils/engine';

const run: Run = async (request) => (await calculate(request)).result;
const KEYS = /^([0-9.+\-*/^%=r]|Enter|Escape|Backspace|Delete)$/;

export function useCalculator() {
  const [state, setState] = useState(initial);
  const [busy, setBusy] = useState(0);
  const latest = useRef(initial);
  const queue = useRef(Promise.resolve());

  // Keys run one at a time, so fast typing is neither lost nor reordered.
  const send = useCallback((key: string) => {
    setBusy((n) => n + 1);
    queue.current = queue.current.then(async () => {
      latest.current = await press(latest.current, key, run);
      setState(latest.current);
      setBusy((n) => n - 1);
    });
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const key = e.key === ',' ? '.' : e.key; // some number pads type a comma
      if (e.ctrlKey || e.metaKey || e.altKey || !KEYS.test(key)) return;
      // Let Enter activate a button that was reached with Tab.
      if (key === 'Enter' && e.target instanceof HTMLButtonElement) return;
      e.preventDefault();
      send(key);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [send]);

  return { state, busy: busy > 0, send };
}
