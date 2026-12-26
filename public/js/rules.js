import { ROSES, lap } from './music.js';
// Pelin säännöt ilman selainta. Aika on sekunteja kappaleen alusta.
export const PERFECT = 0.055, GOOD = 0.12, RELAXED = 1.7; // sekuntia iskusta suuntaansa, rennossa pelissä 1,7-kertainen
export const START_LIGHT = 70, MAX_MULTIPLIER = 5;
export function start(index, relaxed = false) {
    const rose = ROSES[index];
    return { rose, relaxed, ring: 0, lit: rose.rings.map((r) => r.map(() => false)), struck: rose.rings.map((r) => r.map(() => -1)), from: 0, seen: -1, light: START_LIGHT, combo: 0, bestCombo: 0, score: 0, perfect: 0, good: 0, miss: 0, passed: 0, state: 'play' };
}
export const multiplier = (combo) => Math.min(MAX_MULTIPLIER, 1 + Math.floor(combo) / 10);
export const accuracy = (r) => { const all = r.perfect + r.good + r.miss + r.passed; return all ? (r.perfect + 0.6 * r.good) / all : 0; };
// Lähin hetki, jolloin säde on tämän nuotin kohdalla
function nearest(rose, n, t) {
    const at = n.step + Math.round((t / rose.step - n.step) / rose.steps) * rose.steps;
    return { at, off: t - at * rose.step };
}
export function tap(r, t) {
    const none = (verdict) => ({ verdict, ring: r.ring, note: -1, at: -1, points: 0, ringDone: false });
    if (r.state !== 'play')
        return none('wait');
    const wide = r.relaxed ? RELAXED : 1, good = GOOD * wide;
    let best = -1, at = -1, off = Infinity;
    r.rose.rings[r.ring].forEach((n, i) => { if (r.lit[r.ring][i])
        return; const c = nearest(r.rose, n, t); if (c.at >= r.from && Math.abs(c.off) < Math.abs(off)) {
        best = i;
        at = c.at;
        off = c.off;
    } });
    if (Math.abs(off) > good) {
        // Soivien ruutujen tahtiin saa napauttaa vapaasti, eikä kehien välissä rangaista
        if (r.rose.rings.some((ring, k) => ring.some((n, i) => r.lit[k][i] && Math.abs(nearest(r.rose, n, t).off) <= good)))
            return none('echo');
        if (t < r.from * r.rose.step)
            return none('wait');
        r.miss++;
        r.combo = 0;
        lose(r, 12);
        return none(Math.abs(off) > r.rose.step * 1.2 ? 'miss' : off < 0 ? 'early' : 'late');
    }
    const perfect = Math.abs(off) <= PERFECT * wide;
    r.combo++;
    r.bestCombo = Math.max(r.bestCombo, r.combo);
    const points = Math.round((perfect ? 100 : 60) * multiplier(r.combo));
    r.score += points;
    if (perfect)
        r.perfect++;
    else
        r.good++;
    r.light = Math.min(100, r.light + (perfect ? 7 : 4));
    r.lit[r.ring][best] = true;
    r.struck[r.ring][best] = at;
    const hit = { verdict: perfect ? 'perfect' : 'good', ring: r.ring, note: best, at, points, ringDone: r.lit[r.ring].every(Boolean) };
    if (hit.ringDone) {
        if (r.ring === r.rose.rings.length - 1)
            r.state = 'won';
        else {
            r.ring++;
            r.from = Math.ceil((at + r.rose.steps / 4) / r.rose.steps) * r.rose.steps;
        } // uusi kehä alkaa aina kierroksen alusta
    }
    return hit;
}
function lose(r, much) { if (r.relaxed)
    return; r.light = Math.max(0, r.light - much); if (r.light === 0)
    r.state = 'lost'; }
// Kutsutaan joka ruudulla: ohi menneet ruudut syövät valoa, mutta vasta ensimmäisen kierroksen jälkeen, jonka saa kuunnella
export function pass(r, t) {
    let gone = 0;
    const good = GOOD * (r.relaxed ? RELAXED : 1);
    while (r.state === 'play' && (r.seen + 1) * r.rose.step + good < t) {
        r.seen++;
        if (r.seen < r.from + r.rose.steps)
            continue;
        if (r.rose.rings[r.ring].some((n, i) => !r.lit[r.ring][i] && n.step === r.seen % r.rose.steps)) {
            gone++;
            r.passed++;
            r.combo = 0;
            lose(r, 4);
        }
    }
    return gone;
}
export const listening = (r, t) => r.state === 'play' && t < (r.from + r.rose.steps) * r.rose.step - 0.02;
export const angle = (rose, t) => ((((t % lap(rose)) + lap(rose)) % lap(rose)) / lap(rose)) * Math.PI * 2;
