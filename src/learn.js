// How it learns: CMA-ES, a kind of evolution. Try 32 slightly different pups, keep what the best half had in common, repeat.
import { Field, W, H, LIMIT, FLOCK, random } from './field.js';
import { think, SIZE } from './brain.js';

export const PUPS = 32, FLOCKS = 3, ROUND = PUPS * FLOCKS;
const f = new Field(), out = [0, 0];

// The judge's mark for one run: sheep in the pen, time to spare, and a little for the rest being nearer the gate.
export function mark(f) {
  let near = 0; for (let i = 0; i < f.n; i++) if (!f.in[i]) near += Math.hypot(f.x[i] - W / 2, f.y[i]) / 90; else near += 0;
  return f.penned / f.n + (f.penned === f.n ? 1 - f.t / LIMIT : 0) - .5 * near / f.n;
}
export function run(p, seed, g = f) { g.reset(seed); while (!g.over) { think(p, g, out); g.step(out[0], out[1]); } return g; }

// The separable version of CMA-ES (Ros and Hansen, 2008), with changes tried in opposite pairs.
export class Evolution {
  constructor(n, sigma, count, rnd) {
    Object.assign(this, { n, s: sigma, count, rnd, gen: 0, m: new Float64Array(n), pc: new Float64Array(n), ps: new Float64Array(n), C: new Float64Array(n).fill(1) });
    const mu = this.mu = count >> 1; let w = Array.from({ length: mu }, (_, i) => Math.log(mu + .5) - Math.log(i + 1)); const S = w.reduce((a, b) => a + b); w = this.w = w.map(v => v / S);
    const me = this.me = 1 / w.reduce((a, b) => a + b * b, 0);
    this.cc = (4 + me / n) / (n + 4 + 2 * me / n); this.cs = (me + 2) / (n + me + 5);
    this.c1 = 2 / ((n + 1.3) ** 2 + me) * (n + 2) / 3; this.cmu = Math.min(1 - this.c1, 2 * (me - 2 + 1 / me) / ((n + 2) ** 2 + me) * (n + 2) / 3);
    this.d = 1 + 2 * Math.max(0, Math.sqrt((me - 1) / (n + 1)) - 1) + this.cs; this.chi = Math.sqrt(n) * (1 - 1 / (4 * n) + 1 / (21 * n * n));
  }
  gauss() { let u = 0; while (!u) u = this.rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185307 * this.rnd()); }
  ask() {
    const { n, m, s, C } = this; this.X = [];
    for (let k = 0; k < this.count; k += 2) { const a = new Float64Array(n), b = new Float64Array(n); for (let i = 0; i < n; i++) { const d = s * Math.sqrt(C[i]) * this.gauss(); a[i] = m[i] + d; b[i] = m[i] - d; } this.X.push(a, b); }
    return this.X;
  }
  tell(marks) {
    const { n, m, s, C, mu, w, pc, ps, X } = this, best = marks.map((_, i) => i).sort((a, b) => marks[b] - marks[a]), old = Float64Array.from(m); let q = 0;
    for (let i = 0; i < n; i++) { let v = 0; for (let k = 0; k < mu; k++) v += w[k] * X[best[k]][i]; m[i] = v; }
    const a = Math.sqrt(this.cs * (2 - this.cs) * this.me); for (let i = 0; i < n; i++) { ps[i] = (1 - this.cs) * ps[i] + a * (m[i] - old[i]) / s / Math.sqrt(C[i]); q += ps[i] ** 2; }
    q = Math.sqrt(q); const h = q / Math.sqrt(1 - (1 - this.cs) ** (2 * (this.gen + 1))) < (1.4 + 2 / (n + 1)) * this.chi ? 1 : 0, c = Math.sqrt(this.cc * (2 - this.cc) * this.me);
    for (let i = 0; i < n; i++) { pc[i] = (1 - this.cc) * pc[i] + h * c * (m[i] - old[i]) / s; let r = 0; for (let k = 0; k < mu; k++) r += w[k] * ((X[best[k]][i] - old[i]) / s) ** 2; C[i] = (1 - this.c1 - this.cmu) * C[i] + this.c1 * pc[i] ** 2 + this.cmu * r; }
    this.s *= Math.exp(this.cs / this.d * (q / this.chi - 1)); this.gen++;
  }
}

export class Pup {
  constructor(seed) { this.rnd = random(seed); this.es = new Evolution(SIZE, .5, PUPS, this.rnd); this.tries = 0; this.first = Float64Array.from(this.es.ask()[0]); }
  // What it would do right now. Before any practice that is one random brain.
  get brain() { return this.es.gen ? Float64Array.from(this.es.m) : this.first; }
  practise() {
    const X = this.es.ask(), base = 1e6 + (this.rnd() * 1e9 | 0);
    const marks = X.map(p => { let s = 0; for (let e = 0; e < FLOCKS; e++) s += mark(run(p, base + e)); return s; });
    this.es.tell(marks); this.tries += ROUND; return { X, base, marks };
  }
}
