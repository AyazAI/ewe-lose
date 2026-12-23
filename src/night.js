// Night: the 32 slightly different pups of one round of practice, all on the same flock, drawn from their real brains.
import { Field, W, H, GATE, random } from './field.js';
import { think } from './brain.js';
import { PUPS } from './learn.js';
const TAU = Math.PI * 2, out = [0, 0];
export class Night {
  // shows: rounds of practice to show, each { X, base, marks }
  constructor(shows) { this.shows = shows; this.k = -1; this.next(); }
  next() { this.k++; this.t = 0; const s = this.shows[this.k]; if (!s) { this.over = true; return; } this.runs = s.X.map((p, i) => ({ p, f: new Field().reset(s.base) })); const o = s.marks.map((_, i) => i).sort((a, b) => s.marks[b] - s.marks[a]); this.best = new Set(o.slice(0, PUPS / 2)); }
  step(dt, speed = 11) {
    if (this.over) return; this.t += dt; const RUN = 3.3;
    if (this.t < RUN) { this.carry = (this.carry || 0) + dt * speed * 30; while (this.carry >= 1) { this.carry--; for (const r of this.runs) { think(r.p, r.f, out); r.f.step(out[0], out[1]); } } }
    this.pick = Math.min(1, Math.max(0, (this.t - RUN) / .35)); if (this.t > RUN + 1.35) this.next();
  }
  draw(c, w, h, top, bottom) {
    if (this.over) return;
    const cols = w > h ? 8 : 4, rows = PUPS / cols, gap = Math.min(w, h) * .022, cw = Math.min((w - gap * (cols + 1)) / cols, ((bottom - top) / rows - gap) / .86, 190), ch = cw * .86, x0 = (w - cols * (cw + gap) + gap) / 2, y0 = top + (bottom - top - rows * (ch + gap) + gap) / 2, s = cw / 104;
    this.runs.forEach((r, i) => {
      const x = x0 + (i % cols) * (cw + gap), y = y0 + (i / cols | 0) * (ch + gap), good = this.best.has(i), f = r.f;
      c.save(); c.translate(x, y); c.globalAlpha = good ? 1 : 1 - .72 * this.pick;
      c.fillStyle = '#7b6fc0'; c.beginPath(); c.roundRect(0, 0, cw, ch, s * 7); c.fill(); c.fillStyle = good && this.pick ? '#2f8a5b' : '#27606b'; c.beginPath(); c.roundRect(s * 2.5, s * 7, s * 99, ch - s * 9.5, s * 5); c.fill();
      c.fillStyle = '#ffd98a'; c.fillRect((52 - GATE) * s, 0, GATE * 2 * s, s * 7.2);
      c.translate(s * 2, s * 6.5); c.scale(s, s * .97); c.fillStyle = '#fffaf0'; let k = 0;
      c.beginPath(); for (let j = 0; j < f.n; j++) { let a = f.x[j], b = f.y[j]; if (f.in[j]) { a = W / 2 - GATE + 1.5 + (k % 6) * 3; b = -4.7 + (k / 6 | 0) * 3; k++; } const q = f.in[j] ? 1.6 : 2.3; c.moveTo(a + q, b); c.arc(a, b, q, 0, TAU); } c.fill();
      c.fillStyle = '#ff9a3d'; c.beginPath(); c.arc(f.dog.x, f.dog.y, 3.1, 0, TAU); c.fill(); c.restore();
      if (good && this.pick) { c.strokeStyle = `rgba(255,208,46,${this.pick})`; c.lineWidth = Math.max(2, s * 4); c.beginPath(); c.roundRect(x, y, cw, ch, s * 7); c.stroke(); }
    });
  }
}
