import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Calculator } from '../src/components/Calculator';
import { calculate } from '../src/services/api';
import type { CalculationRequest } from '../src/types/calculator';

vi.mock('../src/services/api', () => ({ calculate: vi.fn() }));
const api = vi.mocked(calculate);

async function fake(req: CalculationRequest) {
  const { operation, a, b = 0 } = req;
  if (operation === 'divide' && b === 0) throw new Error('Division by zero is not allowed.');
  const result = { add: a + b, subtract: a - b, multiply: a * b, divide: a / b,
    power: a ** b, sqrt: Math.sqrt(a), percentage: (a * b) / 100 }[operation];
  return { ...req, result };
}
const type = (...keys: string[]) => keys.forEach((key) => fireEvent.keyDown(window, { key }));
const shows = (text: string) => waitFor(() => expect(screen.getByRole('status').textContent).toBe(text));

describe('Calculator', () => {
  beforeEach(() => { api.mockReset().mockImplementation(fake); render(<Calculator />); });
  afterEach(cleanup);

  it.each([
    ['2+3*4=', '20'], ['2+3==', '8'], ['5+=', '10'], ['200+15%=', '230'], ['200*15%=', '30'],
    ['9+16r=', '13'], ['2^10=', '1024'], ['.1+.2=', '0.3'], ['8-10=', '-2'], ['9/2=', '4.5'],
  ])('typing %s shows %s', async (keys, expected) => {
    type(...keys);
    await shows(expected);
  });

  it('accepts clicks, Enter and a comma decimal key', async () => {
    fireEvent.click(screen.getByRole('button', { name: '7' }));
    type(',', '5', '+', '1', 'Enter');
    await shows('8.5');
  });

  it('edits the entry', async () => {
    type('1', '2', '3', 'Backspace');
    fireEvent.click(screen.getByRole('button', { name: 'Change sign' }));
    await shows('-12');
    type('Escape');
    await shows('0');
  });

  it('shows errors and recovers', async () => {
    type(...'1/0=');
    expect((await screen.findByRole('alert')).textContent).toContain('Division by zero');
    type('4');
    await shows('4');
  });

  it('queues keys while a request is pending', async () => {
    let release = () => {};
    api.mockImplementationOnce((req) => new Promise((done) => { release = () => done(fake(req)); }));
    type(...'2+3=+1=');
    await waitFor(() => expect(api).toHaveBeenCalledTimes(1));
    expect(screen.getByRole('main').getAttribute('aria-busy')).toBe('true');
    release();
    await shows('6');
  });
});
