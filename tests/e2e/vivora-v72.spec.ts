import { expect, test } from '@playwright/test';

test.describe('VIVORA V7.2 Experience Center & Real Sandbox Workflows', () => {
  test('loads /experience with 16 roles and switches cleanly', async ({ page }) => {
    await page.goto('/experience');
    await expect(page.getByText('16 Roles').or(page.getByText('16 Vai trò'))).toBeVisible();
    await expect(page.getByRole('button', { name: /Family Manager/i })).toBeVisible();
    await page.getByRole('button', { name: /12 Workflows|12 Kịch bản/i }).click();
    await expect(page.getByText('A · consumer')).toBeVisible();
    await expect(page.getByText('L · customer_support')).toBeVisible();
  });

  test('executes Scenario A end-to-end and verifies failed payment guard on Scenario C', async ({ request }) => {
    const s1 = await request.post('/api/demo/session', { data: { persona: 'consumer' } });
    expect(s1.ok()).toBeTruthy();
    const { token } = await s1.json();

    const runA = await request.post('/api/experience/scenario/A', {
      headers: { Authorization: `Bearer ${token}` },
      data: { paymentScenario: 'SUCCESS' },
    });
    expect(runA.ok()).toBeTruthy();
    const bodyA = await runA.json();
    expect(bodyA.status).toBe('COMPLETED');
    expect(bodyA.createdRecordIds.length).toBeGreaterThanOrEqual(2);

    const runCFail = await request.post('/api/experience/scenario/C', {
      headers: { Authorization: `Bearer ${token}` },
      data: { paymentScenario: 'FAILED' },
    });
    const bodyC = await runCFail.json();
    expect(bodyC.status).toBe('FAILED');
    expect(bodyC.recoveryAction).toBeTruthy();
  });

  test('isolates two independent sandbox sessions and exposes 35 config domains', async ({ request }) => {
    const aLogin = await request.post('/api/demo/session', { data: { persona: 'platform_admin' } });
    const bLogin = await request.post('/api/demo/session', { data: { persona: 'platform_admin' } });
    const { token: tokenA } = await aLogin.json();
    const { token: tokenB } = await bLogin.json();

    await request.patch('/api/admin/simulations/payos/scenario', {
      headers: { Authorization: `Bearer ${tokenA}` },
      data: { scenario: 'TIMEOUT' },
    });

    const simA = await (await request.get('/api/admin/simulations', { headers: { Authorization: `Bearer ${tokenA}` } })).json();
    const simB = await (await request.get('/api/admin/simulations', { headers: { Authorization: `Bearer ${tokenB}` } })).json();
    expect(simA.adapters.find((x: { id: string }) => x.id === 'payos').activeScenario).toBe('TIMEOUT');
    expect(simB.adapters.find((x: { id: string }) => x.id === 'payos').activeScenario).toBe('SUCCESS');

    const cfg = await (await request.get('/api/admin/config-center', { headers: { Authorization: `Bearer ${tokenA}` } })).json();
    expect(cfg.domainCount).toBe(35);
  });
});
