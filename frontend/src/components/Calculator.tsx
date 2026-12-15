import { useCalculator } from '../hooks/useCalculator';
import { format, SYMBOLS } from '../utils/engine';

// [face, key sent, accessible name]
const BUTTONS: [string, string, string?][] = [
  ['C', 'Escape', 'Clear'], ['CE', 'Delete', 'Clear entry'], ['⌫', 'Backspace', 'Backspace'], ['÷', '/', 'Divide'],
  ['√', 'r', 'Square root'], ['xʸ', '^', 'Power'], ['%', '%', 'Percent'], ['×', '*', 'Multiply'],
  ['7', '7'], ['8', '8'], ['9', '9'], ['−', '-', 'Subtract'],
  ['4', '4'], ['5', '5'], ['6', '6'], ['+', '+', 'Add'],
  ['1', '1'], ['2', '2'], ['3', '3'], ['=', '=', 'Equals'],
  ['±', '±', 'Change sign'], ['0', '0'], ['.', '.', 'Decimal point'],
];

export function Calculator() {
  const { state, busy, send } = useCalculator();
  const shown = state.fresh ? format(Number(state.entry)) : state.entry;
  return (
    <main aria-busy={busy}>
      <h1>Calculator</h1>
      <div className="screen">
        <small>{state.op && `${format(state.stored!)} ${SYMBOLS[state.op]}`}{busy && ' …'}</small>
        {state.error ? <p role="alert">{state.error}</p> : <output>{shown}</output>}
      </div>
      <div className="pad">
        {BUTTONS.map(([face, key, name]) => (
          <button key={key} type="button" aria-label={name} className={key === '=' ? 'equals' : /\d|\./.test(key) ? 'digit' : ''}
            onMouseDown={(e) => e.preventDefault()} onClick={() => send(key)}>{face}</button>
        ))}
      </div>
    </main>
  );
}
