import { afterEach, expect, it, vi } from 'vitest';
import { calculate } from '../src/services/api';

const request = { operation: 'add', a: 1, b: 2 } as const;
const reply = (body: unknown, status = 200) =>
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status })));
afterEach(() => vi.unstubAllGlobals());

it('returns results and reports failures', async () => {
  reply({ result: 3 });
  expect((await calculate(request)).result).toBe(3);
  reply({ error: { message: 'Nope.' } }, 422);
  await expect(calculate(request)).rejects.toThrow('Nope.');
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError()));
  await expect(calculate(request)).rejects.toThrow('Cannot reach');
});
