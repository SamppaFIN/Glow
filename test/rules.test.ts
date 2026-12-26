import { describe, expect, test } from 'vitest';
import { ROSES, lap, total, hz } from '../src/music.js';
import { GOOD, PERFECT, START_LIGHT, accuracy, angle, listening, multiplier, pass, start, tap } from '../src/rules.js';

const r0 = ROSES[0];
// Täydellinen pelaaja: odottaa jokaista ruutua ja napauttaa virheellä off
function play(index: number, off = 0) {
  const run = start(index), { rose } = run; let guard = 0;
  while (run.state === 'play' && guard++ < 400) {
    const k = guard - 1, ring = run.ring;
    if (rose.rings[ring].some((n, i) => !run.lit[ring][i] && n.step === k % rose.steps) && k >= run.from) tap(run, k * rose.step + off);
    pass(run, (k + 0.5) * rose.step);
  }
  return { run, steps: guard };
}

describe('kappaleet', () => {
  test('nuotit mahtuvat kierrokseen, eikä samassa kehässä ole kahta samalla askeleella', () => {
    for (const r of ROSES) { expect(r.steps % r.beat).toBe(0); expect(r.steps % r.chords.length).toBe(0); for (const ring of r.rings) { const s = ring.map((n) => n.step); expect(new Set(s).size).toBe(s.length); expect(Math.max(...s)).toBeLessThan(r.steps); } }
  });
  test('osumaikkunat eivät mene päällekkäin nopeimmassakaan kappaleessa', () => { for (const r of ROSES) expect(r.step).toBeGreaterThan(GOOD * 2); });
  test('viritys on 432 Hz', () => { expect(hz(69)).toBe(432); expect(hz(81)).toBe(864); });
});

describe('osumat', () => {
  test('täsmälleen, hyvä ja ohi', () => {
    expect(tap(start(0), 0.05).verdict).toBe('perfect');
    expect(tap(start(0), 0.1).verdict).toBe('good');
    expect(tap(start(0), 2 * r0.step - 0.15).verdict).toBe('early');
    expect(tap(start(0), 0.15).verdict).toBe('late');
  });
  test('ruutu on sama joka kierroksella', () => { const run = start(0); expect(tap(run, lap(r0) * 3 + 0.01)).toMatchObject({ verdict: 'perfect', note: 0, at: 24 }); });
  test('soivan ruudun tahtiin saa napauttaa rangaistuksetta', () => { const run = start(0); tap(run, 0); const light = run.light; expect(tap(run, lap(r0)).verdict).toBe('echo'); expect(run.light).toBe(light); expect(run.miss).toBe(0); });
  test('huti nollaa sarjan ja vie valoa', () => { const run = start(0); tap(run, 0); tap(run, r0.step); expect(run.combo).toBe(0); expect(run.light).toBe(START_LIGHT + 7 - 12); });
  test('kerroin kasvaa kymmenyksen osumalta ja pysähtyy viiteen', () => { expect(multiplier(0)).toBe(1); expect(multiplier(10)).toBe(2); expect(multiplier(999)).toBe(5); });
  test('rennossa pelissä ikkuna on leveämpi eikä valo lopu', () => {
    expect(tap(start(0, true), PERFECT * 1.5).verdict).toBe('perfect');
    const run = start(0, true); for (let i = 0; i < 40; i++) tap(run, r0.step * (2 * i + 1)); expect(run.state).toBe('play'); expect(run.miss).toBe(40);
  });
});

describe('kulku', () => {
  test.each(ROSES.map((r, i) => [r.id, i] as const))('%s: tarkka pelaaja sytyttää koko ikkunan', (_, i) => {
    const { run, steps } = play(i); expect(run.state).toBe('won'); expect(run.perfect).toBe(total(run.rose)); expect(accuracy(run)).toBe(1); expect(run.bestCombo).toBe(total(run.rose));
    expect(steps).toBeLessThanOrEqual(run.rose.steps * 5);
  });
  test('hieman jäljessä oleva pelaaja pääsee myös läpi, mutta pienemmillä pisteillä', () => { const a = play(1).run, b = play(1, 0.09).run; expect(b.state).toBe('won'); expect(b.score).toBeLessThan(a.score); expect(accuracy(b)).toBeCloseTo(0.6); });
  test('ensimmäisen kierroksen saa kuunnella, sen jälkeen ohi menneet ruudut vievät valoa', () => {
    const run = start(0); expect(listening(run, 1)).toBe(true); pass(run, lap(r0) * 0.99); expect(run.light).toBe(START_LIGHT); pass(run, lap(r0) * 2); expect(run.passed).toBe(4); expect(run.light).toBe(START_LIGHT - 16);
  });
  test('valo sammuu, jos ei tee mitään', () => { const run = start(0); pass(run, 60); expect(run.state).toBe('lost'); expect(tap(run, 60).verdict).toBe('wait'); });
  test('uusi kehä alkaa kierroksen alusta, eikä välissä rangaista', () => {
    const run = start(0); for (const n of r0.rings[0]) tap(run, n.step * r0.step); expect(run.ring).toBe(1); expect(run.from % r0.steps).toBe(0); expect(run.from).toBeGreaterThan(6);
    const light = run.light; expect(tap(run, 7 * r0.step).verdict).toBe('wait'); expect(run.light).toBe(light);
  });
  test('säde on ylhäällä kierroksen alussa', () => { expect(angle(r0, 0)).toBe(0); expect(angle(r0, lap(r0) * 1.25)).toBeCloseTo(Math.PI / 2); expect(angle(r0, -lap(r0) / 4)).toBeCloseTo(Math.PI * 1.5); });
});
