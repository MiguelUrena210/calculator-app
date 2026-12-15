import type { BinaryOperation, CalculationRequest } from '../types/calculator';

export type Run = (request: CalculationRequest) => Promise<number>;

export interface State {
  entry: string;
  stored: number | null;
  op: BinaryOperation | null;
  fresh: boolean; // the next digit replaces the entry
  hasOperand: boolean; // the entry counts as the second operand
  repeat: { op: BinaryOperation; b: number } | null;
  error: string;
}

export const initial: State = {
  entry: '0', stored: null, op: null, fresh: true, hasOperand: false, repeat: null, error: '',
};

export const SYMBOLS: Record<BinaryOperation, string> = {
  add: '+', subtract: '−', multiply: '×', divide: '÷', power: '^',
};

const BY_KEY: Record<string, BinaryOperation> = {
  '+': 'add', '-': 'subtract', '*': 'multiply', '/': 'divide', '^': 'power',
};

/** Hides binary floating point noise, e.g. 0.30000000000000004. */
export const format = (value: number) => String(Number(value.toPrecision(12)));

/** Applies one key press. Arithmetic is always delegated to the backend. */
export async function press(s: State, key: string, run: Run): Promise<State> {
  if (key === 'Escape') return initial;
  if (s.error) s = initial;
  const value = Number(s.entry);

  if (/^[0-9.]$/.test(key)) {
    const base = s.fresh ? '0' : s.entry;
    if ((key === '.' && base.includes('.')) || base.replace(/\D/g, '').length >= 15) return s;
    const entry = key !== '.' && (base === '0' || base === '-0') ? base.replace('0', key) : base + key;
    return { ...s, entry, fresh: false, hasOperand: true };
  }
  if (key === 'Delete') return { ...s, entry: '0', fresh: true, hasOperand: true };
  if (key === 'Backspace') {
    if (s.fresh) return s;
    const entry = s.entry.slice(0, -1);
    return { ...s, entry: entry === '' || entry === '-' ? '0' : entry };
  }
  if (key === '±') {
    if (value === 0) return s;
    const entry = s.entry.startsWith('-') ? s.entry.slice(1) : `-${s.entry}`;
    return { ...s, entry, hasOperand: true };
  }

  try {
    if (key === 'r' || key === '%') {
      // As on desk calculators: 200 + 15% means 15% of 200; otherwise 15% is 0.15.
      const whole = s.op === 'add' || s.op === 'subtract' ? s.stored! : 1;
      const result = await run(key === 'r'
        ? { operation: 'sqrt', a: value }
        : { operation: 'percentage', a: value, b: whole });
      return { ...s, entry: String(result), fresh: true, hasOperand: true };
    }
    const next = BY_KEY[key];
    if (next) {
      let stored = value;
      if (s.op && s.stored !== null) {
        stored = s.hasOperand ? await run({ operation: s.op, a: s.stored, b: value }) : s.stored;
      }
      return { ...s, entry: String(stored), stored, op: next, fresh: true, hasOperand: false, repeat: null };
    }
    if (key === '=' || key === 'Enter') {
      const pending = s.op ? { op: s.op, b: value } : s.repeat;
      if (!pending) return { ...s, fresh: true };
      const a = s.op ? s.stored! : value;
      const result = await run({ operation: pending.op, a, b: pending.b });
      return { ...initial, entry: String(result), repeat: pending };
    }
  } catch (e) {
    return { ...initial, error: e instanceof Error ? e.message : 'Calculation failed.' };
  }
  return s;
}
