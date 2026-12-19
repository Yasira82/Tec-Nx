/**
 * The server's NX-Pro check (it gates FEATURED on posted opportunities) reads Pro the
 * same fail-closed way as every screen: a paid plan alone is never Pro.
 * GPT review on Tec-Nx #60: { plan: PRO, isActive: false, future end } returned true.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const future = new Date(Date.now() + 10 * 86_400_000).toISOString();
const past   = new Date(Date.now() - 86_400_000).toISOString();

beforeEach(() => { vi.resetModules(); vi.stubEnv('API_GATEWAY_URL', 'https://gw.test'); });
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

async function status(subscription: Record<string, unknown>) {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ success: true, data: { subscription } }))));
  const { resolveProStatus } = await import('@/lib/nx/server');
  return resolveProStatus('token');
}

describe('resolveProStatus (server, gates featured)', () => {
  it('PRO with isActive false and a future period is NOT Pro', async () => {
    expect(await status({ plan: 'PRO', isActive: false, isExpired: false, current_period_end: future })).toBe(false);
  });
  it('PRO with isActive missing is NOT Pro', async () => {
    expect(await status({ plan: 'PRO', isExpired: false, current_period_end: future })).toBe(false);
  });
  it('PRO, isActive true, live period is Pro', async () => {
    expect(await status({ plan: 'PRO', isActive: true, isExpired: false, current_period_end: future })).toBe(true);
  });
  it('PRO, isActive true, ended period is NOT Pro', async () => {
    expect(await status({ plan: 'PRO', isActive: true, isExpired: false, current_period_end: past })).toBe(false);
  });
  it('no token is NOT Pro', async () => {
    const { resolveProStatus } = await import('@/lib/nx/server');
    expect(await resolveProStatus(null)).toBe(false);
  });
});
