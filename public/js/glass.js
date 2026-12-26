const TAU = Math.PI * 2, LEAD = '#14121a';
const RINGS = [{ c: 0.37, h: 0.115 }, { c: 0.615, h: 0.115 }, { c: 0.855, h: 0.11 }];
export const SUN = 0.2;
export function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return [c, c.getContext('2d')]; }
export const tint = (hex, to, k) => { const n = parseInt(hex.slice(1), 16); return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (to - v) * k)).join(',')})`; };
function path(g, kind, h, w) {
    g.beginPath();
    if (kind === 'round') {
        const r = Math.min(h, w * 1.05);
        g.ellipse(0, 0, Math.max(r, h * 0.8), r, 0, 0, TAU);
    }
    else if (kind === 'lens') {
        g.moveTo(-h, 0);
        g.quadraticCurveTo(0, -w * 2, h, 0);
        g.quadraticCurveTo(0, w * 2, -h, 0);
    }
    else if (kind === 'kite') {
        g.moveTo(-h, 0);
        g.lineTo(h * 0.25, -w);
        g.lineTo(h, 0);
        g.lineTo(h * 0.25, w);
    }
    else {
        g.moveTo(-h, -w * 0.72);
        g.lineTo(h * 0.1, -w);
        g.quadraticCurveTo(h * 0.8, -w * 0.8, h, 0);
        g.quadraticCurveTo(h * 0.8, w * 0.8, h * 0.1, w);
        g.lineTo(-h, w * 0.72);
    }
    g.closePath();
}
// Siirtää piirtämisen ruudun kohdalle
export function onPane(g, rose, ring, step, R, draw, grow = 1) {
    const { c, h } = RINGS[ring], w = c * Math.sin(Math.PI / rose.steps) * 0.9;
    g.save();
    g.rotate((step / rose.steps) * TAU - Math.PI / 2);
    g.translate(c * R, 0);
    path(g, rose.panes[ring], h * R * grow, Math.min(w, h * 1.15) * R * grow);
    draw(h * R, w * R);
    g.restore();
}
function geometry(g, id, R) {
    const ring = (x, y, r) => { g.moveTo((x + r) * R, y * R); g.arc(x * R, y * R, r * R, 0, TAU); };
    const at = (n, d, turn = 0) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU - Math.PI / 2 + turn; return [Math.cos(a) * d, Math.sin(a) * d]; });
    g.beginPath();
    if (id === 'vesica') {
        ring(-0.32, 0, 0.64);
        ring(0.32, 0, 0.64);
        ring(0, -0.32, 0.64);
        ring(0, 0.32, 0.64);
    }
    if (id === 'seed') {
        ring(0, 0, 0.48);
        for (const [x, y] of at(6, 0.48))
            ring(x, y, 0.48);
    }
    if (id === 'flower') {
        ring(0, 0, 0.32);
        for (const [x, y] of [...at(6, 0.32), ...at(6, 0.64), ...at(6, 0.554, Math.PI / 6)])
            ring(x, y, 0.32);
    }
    if (id === 'metatron') {
        const p = [[0, 0], ...at(6, 0.42), ...at(6, 0.84)];
        for (const [x, y] of p)
            ring(x, y, 0.13);
        for (let i = 1; i < 13; i++)
            for (let j = i + 1; j < 13; j++) {
                g.moveTo(p[i][0] * R, p[i][1] * R);
                g.lineTo(p[j][0] * R, p[j][1] * R);
            }
    }
    g.stroke();
}
// Koko ikkuna. Piirretään uudelleen vain, kun jokin ruutu muuttuu. active = kehä, jota nyt sytytetään.
export function drawRose(g, rose, R, lit, active, full) {
    g.save();
    g.lineJoin = 'round';
    // Kivikehys ja askelmerkit
    const stone = g.createLinearGradient(-R, -R, R, R);
    stone.addColorStop(0, '#e6dac3');
    stone.addColorStop(0.5, '#b3a58c');
    stone.addColorStop(1, '#6d6252');
    g.save();
    g.shadowColor = 'rgba(0,0,0,.6)';
    g.shadowBlur = R * 0.12;
    g.shadowOffsetY = R * 0.04;
    g.fillStyle = stone;
    g.beginPath();
    g.arc(0, 0, R * 1.12, 0, TAU);
    g.fill();
    g.restore();
    g.strokeStyle = 'rgba(40,32,24,.55)';
    g.lineWidth = R * 0.008;
    g.beginPath();
    g.arc(0, 0, R * 1.075, 0, TAU);
    g.stroke();
    for (let i = 0; i < rose.steps; i++) {
        const a = (i / rose.steps) * TAU - Math.PI / 2, main = i % rose.beat === 0;
        g.fillStyle = main ? '#2c241c' : 'rgba(44,36,28,.45)';
        g.beginPath();
        g.arc(Math.cos(a) * R * 1.03, Math.sin(a) * R * 1.03, R * (main ? 0.017 : 0.01), 0, TAU);
        g.fill();
    }
    // Taustalasi: yöllä syvänsininen, valmiina vaalea
    g.beginPath();
    g.arc(0, 0, R, 0, TAU);
    g.clip();
    const back = g.createRadialGradient(0, 0, 0, 0, 0, R);
    if (full) {
        back.addColorStop(0, '#fff3cf');
        back.addColorStop(0.6, '#cfdcf0');
        back.addColorStop(1, '#8fa8d8');
    }
    else {
        back.addColorStop(0, '#2b3156');
        back.addColorStop(1, '#141733');
    }
    g.fillStyle = back;
    g.fillRect(-R, -R, R * 2, R * 2);
    g.strokeStyle = full ? 'rgba(20,18,26,.75)' : 'rgba(6,6,14,.8)';
    g.lineWidth = Math.max(1, R * 0.011);
    geometry(g, rose.id, R);
    rose.rings.forEach((ring, k) => {
        for (let s = 0; s < rose.steps; s++) {
            const i = ring.findIndex((n) => n.step === s), color = rose.glass[k];
            onPane(g, rose, k, s, R, (h) => {
                if (i < 0) {
                    g.fillStyle = full ? 'rgba(255,250,232,.62)' : 'rgba(120,132,176,.13)';
                    g.fill();
                }
                else if (lit(k, i)) {
                    const b = g.createRadialGradient(-h * 0.2, 0, 0, 0, 0, h * 1.35);
                    b.addColorStop(0, tint(color, 255, 0.62));
                    b.addColorStop(0.45, tint(color, 255, 0.14));
                    b.addColorStop(1, tint(color, 0, 0.16));
                    g.fillStyle = b;
                    g.fill();
                }
                else {
                    g.fillStyle = tint(color, 14, k === active ? 0.6 : 0.8);
                    g.fill();
                }
                g.strokeStyle = LEAD;
                g.lineWidth = Math.max(1.2, R * 0.016);
                g.stroke();
                if (i >= 0 && !lit(k, i) && k === active) {
                    g.strokeStyle = tint(color, 255, 0.42);
                    g.lineWidth = Math.max(1.2, R * 0.011);
                    g.stroke();
                } // tätä kehää pelataan nyt
            });
        }
    });
    g.restore();
}
// Lattialle lankeava valo: samat ruudut ilman lyijyä pienenä kuvana, joka venytetään lattialle ja pehmenee samalla
export function drawCast(g, rose, size, lit, full) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, size, size);
    g.translate(size / 2, size / 2);
    const R = size * 0.42;
    if (full) {
        g.fillStyle = 'rgba(190,205,240,.5)';
        g.beginPath();
        g.arc(0, 0, R, 0, TAU);
        g.fill();
    }
    g.filter = 'blur(1.4px)';
    rose.rings.forEach((ring, k) => ring.forEach((n, i) => { if (lit(k, i))
        onPane(g, rose, k, n.step, R, () => { g.fillStyle = rose.glass[k]; g.fill(); }, 1.15); }));
    g.filter = 'none';
}
// Kivisali: seinän ladonta, lattian laatat ja näiden raja
export function drawHall(g, W, H, floor) {
    const wall = g.createLinearGradient(0, 0, 0, floor);
    wall.addColorStop(0, '#a89a83');
    wall.addColorStop(1, '#cdbfa6');
    g.fillStyle = wall;
    g.fillRect(0, 0, W, floor);
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const row = Math.max(38, H * 0.062);
    g.lineWidth = 1.5;
    for (let y = floor - row, k = 0; y > -row; y -= row, k++)
        for (let x = -rnd() * row * 2; x < W;) {
            const w = row * (1.5 + rnd() * 1.5);
            g.fillStyle = `rgba(${rnd() > 0.5 ? '255,244,220' : '60,44,30'},${rnd() * 0.1})`;
            g.fillRect(x, y, w, row);
            g.strokeStyle = 'rgba(62,48,34,.34)';
            g.strokeRect(x, y, w, row);
            g.strokeStyle = 'rgba(255,246,226,.14)';
            g.beginPath();
            g.moveTo(x + 2, y + 2);
            g.lineTo(x + w - 2, y + 2);
            g.stroke();
            x += w;
        }
    const ground = g.createLinearGradient(0, floor, 0, H);
    ground.addColorStop(0, '#7d705e');
    ground.addColorStop(1, '#a89880');
    g.fillStyle = ground;
    g.fillRect(0, floor, W, H - floor);
    g.strokeStyle = 'rgba(40,30,22,.45)';
    const deep = H - floor;
    for (let i = 0; i <= 5; i++) {
        const y = floor + deep * (i / 5) ** 1.8;
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(W, y);
        g.stroke();
    }
    for (let i = -14; i <= 14; i++) {
        g.beginPath();
        g.moveTo(W / 2 + i * W * 0.075, floor);
        g.lineTo(W / 2 + i * W * 0.17, H);
        g.stroke();
    }
    g.fillStyle = 'rgba(30,22,16,.4)';
    g.fillRect(0, floor - 3, W, 5);
}
