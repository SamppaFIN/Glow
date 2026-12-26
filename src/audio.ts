import { hz, type Rose } from './music.js';
import type { Run } from './rules.js';

// Musiikki syntyy tässä: jokainen askel ajoitetaan etukäteen äänikellon mukaan, ja sama kello ratkaisee osumat.
const AHEAD = 0.14;
export class Band {
  ctx: AudioContext | null = null;
  muted = false;
  private out!: GainNode; private bus!: GainNode; private hiss!: AudioBuffer;
  private origin = 0; private next = 0; private rose: Rose | null = null;
  private est = 0; private stamp = 0;

  open(): void { // selain sallii äänen vasta napautuksesta
    if (this.ctx) { void this.ctx.resume(); return; }
    const c = this.ctx = new AudioContext({ latencyHint: 'interactive' });
    this.out = c.createGain(); this.out.gain.value = this.muted ? 0 : 0.8; this.out.connect(c.createDynamicsCompressor()).connect(c.destination);
    const len = Math.floor(c.sampleRate * 2.6), hall = c.createBuffer(2, len, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = hall.getChannelData(k); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6; }
    const nave = c.createConvolver(), wet = c.createGain(); nave.buffer = hall; wet.gain.value = 0.22; // kirkon kaiku
    this.bus = c.createGain(); this.bus.connect(this.out); this.bus.connect(nave).connect(wet).connect(this.out);
    this.hiss = c.createBuffer(1, c.sampleRate / 10, c.sampleRate); const h = this.hiss.getChannelData(0); for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;
  }
  begin(rose: Rose): void { this.open(); this.rose = rose; this.next = 0; this.origin = this.ctx!.currentTime + 0.5; this.est = this.ctx!.currentTime; this.stamp = performance.now(); }
  stop(): void { this.rose = null; }
  pause(on: boolean): void { if (this.ctx) void (on ? this.ctx.suspend() : this.ctx.resume()); }
  mute(on: boolean): void { this.muted = on; if (this.ctx) this.out.gain.setTargetAtTime(on ? 0 : 0.8, this.ctx.currentTime, 0.04); }

  // Kappaleen aika sellaisena kuin pelaaja sen kuulee. Äänikello etenee pykälittäin, joten sitä tasoitetaan näytön kellolla.
  time(now: number): number {
    const c = this.ctx!; if (c.state === 'running') { this.est += (now - this.stamp) / 1000; const e = c.currentTime - this.est; this.est += Math.abs(e) > 0.04 ? e : e * 0.1; } this.stamp = now;
    return this.est - this.origin - (c.outputLatency || 0);
  }
  at(stamp: number): number { return this.est + Math.max(-0.1, Math.min(0.05, (stamp - this.stamp) / 1000)) - this.origin - (this.ctx!.outputLatency || 0); }

  schedule(run: Run, ghosts: boolean): void {
    const c = this.ctx, r = this.rose; if (!c || !r || c.state !== 'running') return;
    for (; this.origin + this.next * r.step < c.currentTime + AHEAD; this.next++) {
      const k = this.next, s = k % r.steps, t = Math.max(c.currentTime, this.origin + k * r.step);
      if (s % r.beat === 0) this.drum(t, s === 0 ? 0.5 : 0.34);
      this.tick(t, s % r.beat ? 0.02 : 0.035);
      const half = r.steps / r.chords.length; if (s % half === 0) this.pad(t, r.chords[s / half], half * r.step);
      r.rings.forEach((ring, i) => ring.forEach((n, j) => {
        if (n.step !== s) return;
        if (run.lit[i][j]) { if (k > run.struck[i][j]) this.note(i, n.midi, t, 1); }
        else if (i === run.ring && k >= run.from && (ghosts || k < run.from + r.steps)) this.note(i, n.midi, t, 0.28); // vihje: näin tämä kehä soi
      }));
    }
  }
  note(ring: number, midi: number, t: number, v: number): void { [this.bass, this.pluck, this.bell][ring].call(this, hz(midi), t, v); }
  strike(ring: number, midi: number, perfect: boolean): void { const t = this.ctx!.currentTime; this.note(ring, midi, t, perfect ? 1.25 : 0.9); if (perfect) this.bell(hz(midi + (ring === 0 ? 36 : 12)), t, 0.35); }
  wrong(): void { const t = this.ctx!.currentTime; this.tone('triangle', 92, t, 0.16, 0.12, 60); }
  finale(rose: Rose): void { const t = this.ctx!.currentTime; rose.chords[0].forEach((m, i) => { this.bell(hz(m + 12), t + i * 0.09, 0.8); this.bell(hz(m + 24), t + 0.3 + i * 0.09, 0.5); }); }

  private tone(type: OscillatorType, f: number, t: number, v: number, len: number, to = f, soft = 0.006): void {
    const c = this.ctx!, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + soft); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(this.bus); o.start(t); o.stop(t + len + 0.03);
  }
  private bass(f: number, t: number, v: number): void { this.tone('triangle', f * 2, t, 0.2 * v, 0.5); this.tone('sine', f, t, 0.3 * v, 0.55); }
  private pluck(f: number, t: number, v: number): void { this.tone('triangle', f, t, 0.17 * v, 0.7); this.tone('sine', f * 2, t, 0.05 * v, 0.3); }
  private bell(f: number, t: number, v: number): void { this.tone('sine', f, t, 0.1 * v, 1.5); this.tone('sine', f * 2.76, t, 0.025 * v, 0.5); }
  private pad(t: number, chord: number[], len: number): void { for (const m of chord) this.tone('sine', hz(m), t, 0.032, len * 1.15, hz(m), len * 0.4); }
  private drum(t: number, v: number): void { this.tone('sine', 120, t, v, 0.22, 44); }
  private tick(t: number, v: number): void { const c = this.ctx!, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.hiss; f.type = 'highpass'; f.frequency.value = 6500; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045); s.connect(f).connect(g).connect(this.out); s.start(t); s.stop(t + 0.06); }
}
