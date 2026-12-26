import { ROSES } from './music.js';
import { accuracy, angle, listening, multiplier, pass, start, tap } from './rules.js';
import { Band } from './audio.js';
import { SUN, canvas, drawCast, drawHall, drawRose, onPane, tint } from './glass.js';
const TEXT = {
    fi: { perfect: 'Täsmälleen', good: 'Hyvä', echo: '', early: 'Liian aikaisin', late: 'Liian myöhään', miss: 'Ohi', wait: '', listen: 'Kuuntele kierros', ring: 'Seuraava kehä', won: 'hehkuu', lost: 'Valo sammui', lostText: 'Kuuntele ensin yksi kierros. Vihjeäänet kertovat, milloin ruudut tulevat.', all: 'Kaikki neljä ikkunaa hehkuvat.', points: 'pistettä', acc: 'Tarkkuus', combo: 'Pisin sarja', record: 'Uusi ennätys', next: 'Seuraava ikkuna', again: 'Soita uudestaan', menu: 'Ikkunat', locked: 'Avautuu, kun edellinen hehkuu', fresh: 'Soita', on: 'Laita ääni päälle', off: 'Mykistä ääni', pause: 'Tauko', stage: 'Ikkunaruusu. Napauta tai paina välilyöntiä, kun valonsäde osuu värilliseen ruutuun.' },
    en: { perfect: 'Spot on', good: 'Good', echo: '', early: 'Too early', late: 'Too late', miss: 'Missed', wait: '', listen: 'Listen for one lap', ring: 'Next ring', won: 'is glowing', lost: 'The light went out', lostText: 'Listen for one lap first. The quiet notes tell you when the panes are coming.', all: 'All four windows are glowing.', points: 'points', acc: 'Accuracy', combo: 'Longest run', record: 'New record', next: 'Next window', again: 'Play again', menu: 'Windows', locked: 'Opens when the previous one glows', fresh: 'Play', on: 'Turn sound on', off: 'Mute sound', pause: 'Pause', stage: 'A rose window. Tap or press space when the beam of light meets a coloured pane.' },
};
const $ = (q) => document.querySelector(q);
const store = { get: (k) => { try {
        return localStorage.getItem('glow-' + k);
    }
    catch {
        return null;
    } }, set: (k, v) => { try {
        localStorage.setItem('glow-' + k, v);
    }
    catch { /* yksityinen selaus */ } } };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let lang = store.get('lang') || ((navigator.language || 'fi').startsWith('fi') ? 'fi' : 'en');
const best = JSON.parse(store.get('best') || '[0,0,0,0]');
const name = (r) => r[lang], open = (i) => i === 0 || best[i - 1] > 0;
const view = $('#stage'), g = view.getContext('2d'), band = new Band();
let W = 0, H = 0, D = 1, R = 0, cx = 0, cy = 0, floor = 0, hall = canvas(1, 1)[0], glass = canvas(1, 1), room = 0.12;
const cast = canvas(150, 150);
let sx = 0, sy = 0; // valmis ikkuna väistää tuloskorttia
let run = null, index = 0, screen = 'menu', now = 0, endAt = 0;
let flash = [];
function resize() {
    D = Math.min(2, devicePixelRatio || 1);
    W = innerWidth;
    H = innerHeight;
    view.width = W * D;
    view.height = H * D;
    const wide = W > H;
    floor = H * (wide ? 0.86 : 0.76);
    R = Math.min(W * 0.42, H * (wide ? 0.355 : 0.29));
    cx = W / 2;
    cy = wide ? H * 0.45 : H * 0.42;
    const [c, x] = canvas(W * D, H * D);
    x.scale(D, D);
    drawHall(x, W, H, floor);
    hall = c;
    glass = canvas(R * 2.6 * D, R * 2.6 * D);
    paint();
    thumbs();
}
function paint() {
    const x = glass[1], s = glass[0].width;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, s, s);
    if (!run)
        return;
    const r = run, lit = (k, i) => r.lit[k][i];
    x.translate(s / 2, s / 2);
    drawRose(x, r.rose, R * D, lit, r.state === 'play' ? r.ring : -1, r.state === 'won');
    drawCast(cast[1], r.rose, 150, lit, r.state === 'won');
}
function thumbs() {
    ROSES.forEach((rose, i) => { const c = document.querySelector(`[data-rose="${i}"] canvas`); if (!c)
        return; const size = c.clientWidth * D || 1; c.width = c.height = size; const x = c.getContext('2d'); x.translate(size / 2, size / 2); drawRose(x, rose, size * 0.42, () => best[i] > 0, open(i) ? 0 : -1, best[i] > 0); });
}
const share = (r) => (r.state === 'won' ? 1 : r.lit.flat().filter(Boolean).length / r.lit.flat().length * 0.8);
function draw() {
    const target = screen === 'menu' ? 0.12 + 0.2 * best.filter(Boolean).length : run ? 0.12 + share(run) * 0.88 : 0.12;
    room += (target - room) * 0.05;
    g.setTransform(D, 0, 0, D, 0, 0);
    g.drawImage(hall, 0, 0, W, H);
    // Hämärä väistyy sitä mukaa, kun ikkuna täyttyy
    const dusk = g.createRadialGradient(cx, cy, R * 0.6, cx, cy, Math.max(W, H) * 0.75), a = 0.86 - room * 0.3, m = (from, to) => Math.round(from + (to - from) * room);
    dusk.addColorStop(0, `rgba(${m(26, 70)},${m(26, 42)},${m(52, 36)},${a - 0.1})`);
    dusk.addColorStop(1, `rgba(${m(14, 36)},${m(14, 22)},${m(34, 26)},${Math.min(0.95, a + 0.06)})`);
    g.fillStyle = dusk;
    g.fillRect(0, 0, W, H);
    if (screen === 'menu' || !run)
        return;
    const aside = screen === 'done', wide = W > H, slide = calm.matches ? 1 : 0.08;
    sx += ((aside && wide ? Math.min(0, W - Math.min(W * 0.04 + 390, W * 0.45) - R * 1.16 - cx) : 0) - sx) * slide;
    sy += ((aside && !wide ? Math.min(0, R * 1.15 + 58 - cy) : 0) - sy) * slide;
    const t = band.ctx ? band.time(now) : 0, a0 = angle(run.rose, t) - Math.PI / 2, playing = run.state === 'play';
    g.save();
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = 0.95;
    const fw = R * 2.7, fh = Math.max(60, (H - floor) * 0.98); // värivalo lattialla
    g.setTransform(D, 0, D * 0.22, D, D * (cx + sx - fw / 2 - fh * 0.11), D * floor);
    g.imageSmoothingQuality = 'high';
    g.drawImage(cast[0], 0, 0, fw, fh);
    g.restore();
    g.save();
    g.translate(cx + sx, cy + sy);
    if (run.state === 'won' && !calm.matches) {
        const halo = g.createRadialGradient(0, 0, R, 0, 0, R * 1.9);
        halo.addColorStop(0, 'rgba(255,226,160,.34)');
        halo.addColorStop(1, 'rgba(255,226,160,0)');
        g.fillStyle = halo;
        g.fillRect(-R * 2, -R * 2, R * 4, R * 4);
    }
    g.drawImage(glass[0], -R * 1.3, -R * 1.3, R * 2.6, R * 2.6);
    // Valonsäde kiertää ikkunan kerran tahdissa
    g.save();
    g.beginPath();
    g.arc(0, 0, R, 0, 7);
    g.clip();
    g.globalCompositeOperation = 'screen';
    const tail = calm.matches ? 0.12 : 0.55;
    for (let i = 0; i < 12; i++) {
        g.fillStyle = `rgba(255,222,150,${0.2 * (1 - i / 12) ** 2})`;
        g.beginPath();
        g.moveTo(0, 0);
        g.arc(0, 0, R, a0 - (tail * (i + 1)) / 12, a0 - (tail * i) / 12);
        g.fill();
    }
    g.restore();
    g.strokeStyle = '#fff4d2';
    g.lineWidth = Math.max(2, R * 0.016);
    g.beginPath();
    g.moveTo(Math.cos(a0) * R * SUN, Math.sin(a0) * R * SUN);
    g.lineTo(Math.cos(a0) * R * 1.03, Math.sin(a0) * R * 1.03);
    g.stroke();
    // Ruutu kirkastuu, kun säde lähestyy sitä
    if (playing)
        run.rose.rings[run.ring].forEach((n, i) => {
            if (run.lit[run.ring][i])
                return;
            const ahead = ((n.step * run.rose.step - t) % (run.rose.steps * run.rose.step) + run.rose.steps * run.rose.step) % (run.rose.steps * run.rose.step), near = 1 - ahead / 0.75;
            if (near > 0 && t > run.from * run.rose.step - 0.8)
                onPane(g, run.rose, run.ring, n.step, R, () => { g.fillStyle = tint(run.rose.glass[run.ring], 255, 0.2 * near); g.globalAlpha = near * 0.75; g.fill(); g.globalAlpha = 1; g.strokeStyle = '#fff'; g.lineWidth = R * 0.012; g.stroke(); });
        });
    for (const f of flash) { // osuma: ruutu välähtää ja valo putoaa lattialle
        const k = 1 - (now - f.t) / 520;
        if (k <= 0)
            continue;
        const color = run.rose.glass[f.ring];
        onPane(g, run.rose, f.ring, f.step, R, () => { g.fillStyle = `rgba(255,252,238,${k * 0.85})`; g.fill(); });
        if (!calm.matches) {
            onPane(g, run.rose, f.ring, f.step, R, () => { g.strokeStyle = tint(color, 255, 0.5); g.globalAlpha = k; g.lineWidth = R * 0.02 * k; g.stroke(); g.globalAlpha = 1; }, 1 + (1 - k) * (f.perfect ? 1.3 : 0.7));
            const p = (f.step / run.rose.steps) * 6.283 - Math.PI / 2, d = [0.37, 0.615, 0.855][f.ring] * R, x = Math.cos(p) * d, y = Math.sin(p) * d, fy = floor - cy - sy + (H - floor) * 0.5;
            g.save();
            g.globalCompositeOperation = 'screen';
            const s = g.createLinearGradient(0, y, 0, fy);
            s.addColorStop(0, tint(color, 255, 0.25));
            s.addColorStop(1, 'rgba(0,0,0,0)');
            g.globalAlpha = k * 0.4;
            g.fillStyle = s;
            g.beginPath();
            g.moveTo(x - R * 0.05, y);
            g.lineTo(x + R * 0.05, y);
            g.lineTo(x * 1.25 + R * 0.24, fy);
            g.lineTo(x * 1.25 - R * 0.14, fy);
            g.fill();
            g.restore();
        }
    }
    // Aurinko on valomittari: se täyttyy osumista ja hiipuu hudeista
    const l = run.relaxed ? 1 : run.light / 100, beat = calm.matches ? 0 : Math.max(0, 1 - ((t / run.rose.step) % run.rose.beat) / 1.4) * 0.05, s = R * SUN;
    g.fillStyle = '#15131c';
    g.beginPath();
    g.arc(0, 0, s, 0, 7);
    g.fill();
    const sun = g.createRadialGradient(0, 0, 0, 0, 0, s);
    sun.addColorStop(0, '#fff8e0');
    sun.addColorStop(0.55, '#ffcf5c');
    sun.addColorStop(1, '#e8862a');
    g.fillStyle = sun;
    g.beginPath();
    g.arc(0, 0, s * (0.12 + 0.76 * l + beat), 0, 7);
    g.fill();
    g.strokeStyle = l < 0.3 ? '#ff7a5c' : '#e6dac3';
    g.lineWidth = R * 0.016;
    g.beginPath();
    g.arc(0, 0, s, 0, 7);
    g.stroke();
    g.restore();
}
let sayTimer = 0;
function say(text, tone = '') { const e = $('#say'); clearTimeout(sayTimer); e.textContent = text; e.className = 'show ' + tone; if (tone !== 'stay')
    sayTimer = window.setTimeout(() => { e.className = ''; }, 900); }
function hud() { if (!run)
    return; $('#score').textContent = String(run.score); const m = multiplier(run.combo); $('#mult').textContent = m > 1 ? '×' + m.toFixed(1).replace('.', lang === 'fi' ? ',' : '.') : ''; }
function show(next, focus = true) {
    screen = next;
    document.body.dataset.screen = next;
    for (const id of ['menu', 'pause', 'done'])
        $('#' + id).hidden = id !== next;
    if (!focus)
        return;
    if (next !== 'play')
        $(`#${next} [data-first]`)?.focus({ preventScroll: true });
    else
        view.focus({ preventScroll: true });
}
function begin(i) {
    index = i;
    run = start(i, $('#relaxed').checked);
    flash = [];
    endAt = 0;
    sx = sy = 0;
    band.begin(run.rose);
    $('#name').textContent = name(run.rose);
    hud();
    paint();
    show('play');
    say(TEXT[lang].listen, 'stay');
}
function menu() { run = null; band.stop(); band.pause(false); list(); show('menu'); thumbs(); }
function finish() {
    const r = run, T = TEXT[lang], won = r.state === 'won', record = won && r.score > best[index];
    if (record) {
        best[index] = r.score;
        store.set('best', JSON.stringify(best));
    }
    if (!won)
        band.stop();
    const last = index === ROSES.length - 1;
    $('#done h2').textContent = won ? `${name(r.rose)} ${T.won}` : T.lost;
    $('#done-text').textContent = won ? (last && best.every(Boolean) ? T.all : '') : T.lostText;
    $('#done dl').innerHTML = won ? [[record ? T.record : T.points[0].toUpperCase() + T.points.slice(1), r.score], [T.acc, Math.round(accuracy(r) * 100) + ' %'], [T.combo, r.bestCombo]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('') : '';
    const b = $('#go');
    b.textContent = won && !last ? T.next : T.again;
    b.onclick = () => begin(won && !last ? index + 1 : index);
    $('#again').hidden = !won || last;
    show('done');
}
function strike(stamp) {
    if (screen !== 'play' || !run || !band.ctx)
        return;
    const was = run.ring, h = tap(run, band.at(stamp)), T = TEXT[lang];
    if (h.note >= 0) {
        const n = run.rose.rings[h.ring][h.note];
        band.strike(h.ring, n.midi, h.verdict === 'perfect');
        navigator.vibrate?.(h.verdict === 'perfect' ? 22 : 12);
        flash = flash.filter((f) => now - f.t < 520);
        flash.push({ ring: h.ring, step: n.step, t: now, perfect: h.verdict === 'perfect' });
        paint();
        say(h.ringDone && run.ring !== was ? T.ring : T[h.verdict], h.verdict);
        if (run.state === 'won') {
            band.finale(run.rose);
            endAt = now + 2600;
        }
    }
    else if (h.verdict === 'miss' || h.verdict === 'early' || h.verdict === 'late') {
        band.wrong();
        say(T[h.verdict], 'bad');
    }
    hud();
}
view.addEventListener('pointerdown', (e) => { e.preventDefault(); strike(e.timeStamp); });
addEventListener('keydown', (e) => {
    if (screen === 'play' && (e.key === ' ' || e.key === 'Enter') && document.activeElement === view) {
        e.preventDefault();
        if (!e.repeat)
            strike(e.timeStamp);
    }
    if (e.key === 'Escape') {
        if (screen === 'play')
            pause(true);
        else if (screen === 'pause')
            pause(false);
    }
});
function pause(on) { if (on ? screen !== 'play' : screen !== 'pause')
    return; band.pause(on); show(on ? 'pause' : 'play'); }
document.addEventListener('visibilitychange', () => { if (document.hidden)
    pause(true); });
function frame(t) {
    now = t;
    if (run && band.ctx && (screen === 'play' || screen === 'done')) {
        const time = band.time(t);
        band.schedule(run, run.relaxed);
        if (screen === 'play') {
            if (run.state === 'play') {
                if (pass(run, time)) {
                    hud();
                }
                if (listening(run, time) && run.ring === 0 && run.combo === 0 && !run.miss)
                    say(TEXT[lang].listen, 'stay');
                else if ($('#say').classList.contains('stay'))
                    $('#say').className = '';
            }
            if (run.state === 'lost' && !endAt) {
                paint();
                endAt = t + 700;
            }
            if (endAt && t > endAt) {
                endAt = 0;
                finish();
            }
        }
    }
    draw();
    requestAnimationFrame(frame);
}
function list() {
    const T = TEXT[lang];
    $('#roses').innerHTML = ROSES.map((r, i) => `<li><button type="button" data-rose="${i}" ${open(i) ? '' : 'disabled'} ${i === Math.max(0, ROSES.findIndex((_, k) => open(k) && !best[k])) ? 'data-first' : ''}><canvas aria-hidden="true"></canvas><b>${name(r)}</b><span>${!open(i) ? T.locked : best[i] ? `${best[i]} ${T.points}` : T.fresh}</span></button></li>`).join('');
}
function translate() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-fi]').forEach((e) => { e.textContent = e.dataset[lang]; });
    view.setAttribute('aria-label', TEXT[lang].stage);
    $('#stop').setAttribute('aria-label', TEXT[lang].pause);
    list();
    thumbs();
    sound(band.muted);
}
function sound(off) { band.mute(off); store.set('muted', off ? '1' : ''); const b = $('#mute'); b.setAttribute('aria-pressed', String(off)); b.setAttribute('aria-label', off ? TEXT[lang].on : TEXT[lang].off); }
$('#roses').addEventListener('click', (e) => { const b = e.target.closest('[data-rose]'); if (b)
    begin(Number(b.dataset.rose)); });
$('#mute').addEventListener('click', () => { sound(!band.muted); if (screen === 'play')
    view.focus(); });
$('#stop').addEventListener('click', () => pause(true));
$('#resume').addEventListener('click', () => pause(false));
$('#again').addEventListener('click', () => begin(index));
document.querySelectorAll('[data-menu]').forEach((b) => b.addEventListener('click', menu));
$('#lang').addEventListener('click', () => { lang = lang === 'fi' ? 'en' : 'fi'; store.set('lang', lang); translate(); });
$('#relaxed').checked = store.get('relaxed') === '1';
$('#relaxed').addEventListener('change', (e) => store.set('relaxed', e.target.checked ? '1' : ''));
addEventListener('resize', resize);
band.muted = store.get('muted') === '1';
translate();
show('menu', false);
resize();
requestAnimationFrame(frame);
Object.assign(window, { glow: { band, get run() { return run; } } }); // selaintesti lukee tästä kellon ja tilanteen
if ('serviceWorker' in navigator && location.protocol === 'https:')
    void navigator.serviceWorker.register('./sw.js');
