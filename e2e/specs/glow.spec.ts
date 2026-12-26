import { expect, test, type Page } from '@playwright/test';

// Pelaa kuin pelaaja: katsoo kappaleen kelloa ja napauttaa, kun säde on ruudun kohdalla
const play = (page: Page) => page.evaluate(() => new Promise<void>((done) => {
  const stage = document.querySelector('#stage')!, used = new Set<number>();
  const look = () => {
    const { band, run } = (window as any).glow, t = band.time(performance.now()), r = run.rose, k = Math.round(t / r.step);
    if (run.state !== 'play') return done();
    if (k >= run.from && !used.has(k) && t >= k * r.step - 0.004 && r.rings[run.ring].some((n: any, i: number) => !run.lit[run.ring][i] && n.step === k % r.steps)) { used.add(k); stage.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }
    setTimeout(look, 4);
  };
  look();
}));
const run = (page: Page) => page.evaluate(() => { const { run } = (window as any).glow; return { state: run.state, light: run.light, miss: run.miss, perfect: run.perfect, good: run.good }; });

test.beforeEach(async ({ page }) => { page.on('pageerror', (e) => { throw e; }); await page.goto('/'); });

test('valikossa on neljä ikkunaa, joista ensimmäinen on auki', async ({ page }) => {
  await expect(page.locator('[data-rose]')).toHaveCount(4); await expect(page.locator('[data-rose]:enabled')).toHaveCount(1);
  expect(await page.evaluate(() => document.querySelector('#menu')!.scrollHeight <= innerHeight + 1)).toBe(true);
  await page.click('#lang'); await expect(page.locator('#menu')).toContainText('Tap when the beam');
});

test('ensimmäisen ikkunan voi soittaa läpi, ja seuraava avautuu', async ({ page }) => {
  await page.click('[data-rose="0"]'); await play(page);
  const r = await run(page); expect(r.state).toBe('won'); expect(r.perfect + r.good).toBe(11); expect(r.miss).toBe(0);
  await expect(page.locator('#done')).toContainText('Vesica piscis hehkuu', { timeout: 6000 });
  await page.click('#done [data-menu]'); await expect(page.locator('[data-rose]:enabled')).toHaveCount(2);
});

test('hudit sammuttavat valon, mutta rennossa pelissä eivät', async ({ page }) => {
  const miss = async () => { for (let i = 0; i < 9; i++) await page.evaluate(() => new Promise<void>((ok) => { const go = () => { const { band, run } = (window as any).glow; const x = (band.time(performance.now()) / run.rose.step) % 2; if (x > 0.9 && x < 1.1 && band.time(performance.now()) > 0) { document.querySelector('#stage')!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); setTimeout(ok, 120); } else setTimeout(go, 4); }; go(); })); };
  await page.click('[data-rose="0"]'); await miss(); await expect(page.locator('#done')).toContainText('Valo sammui');
  await page.click('#done [data-menu]'); await page.check('#relaxed'); await page.click('[data-rose="0"]'); await miss(); expect((await run(page)).state).toBe('play');
});

test('tauko pysäyttää kappaleen, ja välilyönti soittaa', async ({ page }) => {
  await page.click('[data-rose="0"]'); await page.waitForTimeout(700); await page.keyboard.press('Escape'); await expect(page.locator('#pause')).toBeVisible(); await page.waitForTimeout(150);
  const t = () => page.evaluate(() => (window as any).glow.band.time(performance.now())); const a = await t(); await page.waitForTimeout(500); expect(Math.abs((await t()) - a)).toBeLessThan(0.02);
  await page.click('#resume'); await expect(page.locator('#pause')).toBeHidden(); await page.waitForTimeout(200); await page.keyboard.press(' '); const r = await run(page); expect(r.perfect + r.good + r.miss).toBe(1);
});
