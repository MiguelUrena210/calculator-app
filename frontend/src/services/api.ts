import type { CalculationRequest, CalculationResponse } from '../types/calculator';

const BASE = import.meta.env.VITE_API_URL ?? '';

export async function calculate(request: CalculationRequest): Promise<CalculationResponse> {
  let res: Response;
  try {
    res = await fetch(`${BASE}/api/v1/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new Error('Cannot reach the server. Check your connection and try again.');
  }
  const body = await res.json().catch(() => null);
  if (!res.ok || typeof body?.result !== 'number') {
    throw new Error(body?.error?.message ?? 'The server returned an unexpected response.');
  }
  return body as CalculationResponse;
}
