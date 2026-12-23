// The picture: hills, two fields, stone walls. The parts that never move are painted once.
import { W, H, GATE, random } from './field.js';
import { sheep, dog, COATS } from './animals.js';
const TAU = Math.PI * 2;

// One camera looking at some ground. x runs left to right, y runs from the hills (0) towards you (80).
class View {
  constructor(cx, width, span, top, bottom, ratio) {
    this.cx = cx; this.D = 92 * ratio / (1 - ratio); this.near = width / span; this.F = this.near * this.D; const far = this.F / (this.D + 92);
    this.C = (bottom - top) / (this.near - far); this.top = top - this.C * far;
  }
  scale(y) { return this.F / (this.D + H - y); }
  at(x, y) { const s = this.scale(y); return [this.cx + x * s, this.top + this.C * s, s]; }
  back(px, py) { const s = Math.max(1e-6, (py - this.top) / this.C); return [(px - this.cx) / s, H + this.D - this.F / s]; }
}
const layer = (w, h, dpr) => { const c = document.createElement('canvas'); c.width = w * dpr; c.height = h * dpr; const g = c.getContext('2d'); g.scale(dpr, dpr); return g; };

export class Scene {
  constructor(canvas) { this.canvas = canvas; this.c = canvas.getContext('2d'); }
  size(w, h, dpr) {
    this.w = w; this.h = h; this.dpr = dpr; this.canvas.width = w * dpr; this.canvas.height = h * dpr; this.wide = w > h * .98;
    if (this.wide) {
      const top = h * .27, bottom = h - Math.max(14, h * .035), v = new View(w / 2, w, 214, top, bottom, w > h * 1.25 ? .7 : .8);
      this.fields = [{ v, ox: -103 }, { v, ox: 3 }]; this.horizon = top - (bottom - top) * .02;
    } else {
      const foot = Math.min(96, h * .115), top = h * .165, mid = (h - foot - top) / 2, a = new View(w / 2, w, 105, top, top + mid - 8, .8), b = new View(w / 2, w, 105, top + mid + 14, h - foot, .8);
      this.fields = [{ v: b, ox: -50 }, { v: a, ox: -50 }]; this.horizon = top - 4;
    }
    this.paint();
  }
  at(i, x, y) { const f = this.fields[i]; return f.v.at(x + f.ox, y); }
  toField(px, py) { const f = this.fields[0], p = f.v.back(px, py); return [p[0] - f.ox, p[1]]; }

  paint() {
    const { w, h, dpr, wide } = this, r = random(7), g = this.back = layer(w, h, dpr), hz = this.horizon, G = (y0, y1, ...s) => { const q = g.createLinearGradient(0, y0, 0, y1); s.forEach((v, i) => q.addColorStop(i / (s.length - 1), v)); return q; };
    g.fillStyle = G(0, hz, '#2fb4c8', '#a6e0cf', '#fff0bd'); g.fillRect(0, 0, w, h);
    // sun and clouds
    const u = Math.min(w, h * 1.6) / 100; g.fillStyle = '#fffbe2'; g.beginPath(); g.arc(w * .82, hz * .42, u * 3.4, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.75)'; for (const [x, y, s] of [[.1, .28, 1], [.62, .2, .75], [.93, .62, .8], [.36, .55, .55]]) for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(w * x + (i - 2) * u * 3 * s, hz * y - (i % 2) * u * s, u * 3.2 * s, u * (1 + (i === 2) * .8) * s, 0, 0, TAU); g.fill(); }
    // hills, far to near
    const hill = (base, amp, seed, a, b) => { const q = random(seed), f = [q() * 6, q() * 6, q() * 6], y = x => base - amp * (.55 + .3 * Math.sin(x * 4.1 + f[0]) + .2 * Math.sin(x * 9.3 + f[1]) + .06 * Math.sin(x * 23 + f[2])); g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 80; i++) g.lineTo(w * i / 80, y(i / 80)); g.lineTo(w, h); g.fillStyle = G(base - amp, base, a, b); g.fill(); return y; };
    hill(hz, hz * .52, 3, '#8d8fd6', '#b9a5dd'); hill(hz, hz * .36, 14, '#5d79bd', '#7f9fce');
    const y3 = hill(hz + 4, hz * .24, 25, '#2f8f86', '#5cb58b');
    g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = Math.max(1, u * .16); for (let i = 1; i < 9; i++) { const x = i / 9 + r() * .05; g.beginPath(); g.moveTo(w * x, y3(x)); g.lineTo(w * (x + (r() - .5) * .08), hz + 6); g.stroke(); }
    for (let i = 0; i < 26; i++) { const x = r(), y = y3(x) + r() * hz * .13, s = u * (.7 + r() * .7); g.fillStyle = '#1d6a6c'; g.beginPath(); g.ellipse(w * x, y, s, s * 1.15, 0, 0, TAU); g.fill(); g.fillStyle = '#4aa57a'; g.beginPath(); g.ellipse(w * x + s * .25, y - s * .3, s * .6, s * .65, 0, 0, TAU); g.fill(); }
    // ground
    g.fillStyle = G(hz, h, '#4f9f47', '#5fae3f'); g.fillRect(0, hz, w, h - hz);
    if (!wide) { const [, y] = this.at(0, 50, -15); g.fillStyle = '#4f9f47'; g.fillRect(0, y, w, h - y); }
    // trees and bushes outside the walls
    const tree = (x, y, i) => { const [a, b, s] = this.at(i, x, y); g.fillStyle = 'rgba(38,24,96,.26)'; g.beginPath(); g.ellipse(a - s * 5, b + s, s * 8, s * 2.4, 0, 0, TAU); g.fill(); g.fillStyle = '#7c3f2a'; g.fillRect(a - s, b - s * 7, s * 2, s * 7.6); for (const [p, q, k, f] of [[0, -11, 6.4, '#1d6a6c'], [1, -12.5, 5, '#2f8a5b'], [2, -14, 3, '#63b86a']]) { g.fillStyle = f; for (const [u, v] of [[-.7, .25], [.7, .3], [0, -.4]]) { g.beginPath(); g.arc(a + s * (p + u * k * .8), b + s * (q + v * k), s * k * .72, 0, TAU); g.fill(); } } };
    if (wide) for (const [i, x, y] of [[0, -18, -6], [0, -44, 2], [0, -11, 8], [0, -31, 14], [1, 118, -5], [1, 143, 1], [1, 112, 7], [1, 130, 15], [0, -14, 34], [1, 114, 36], [0, 88, -9], [1, 12, -9]].sort((a, b) => a[2] - b[2])) tree(x, y, i);
    const poly = (i, ps, fill) => { g.beginPath(); ps.forEach((p, k) => { const q = this.at(i, ...p); k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); g.fillStyle = fill; g.fill(); };
    this.walls = layer(w, h, dpr); this.front = layer(w, h, dpr);
    for (const i of [1, 0]) {
      poly(i, [[0, 0], [W, 0], [W, H], [0, H]], '#8fcb43');
      for (let k = 0; k < 10; k += 2) poly(i, [[k * 10, 0], [k * 10 + 10, 0], [k * 10 + 10, H], [k * 10, H]], '#a2d850');
      const px = 14, y0 = -13; poly(i, [[W / 2 - px, y0], [W / 2 + px, y0], [W / 2 + px, 0], [W / 2 - px, 0]], '#e7c877');
      poly(i, [[W / 2 - GATE, 0], [W / 2 + GATE, 0], [W / 2 + GATE * .7, 9], [W / 2, 13], [W / 2 - GATE * .7, 9]], 'rgba(231,200,119,.75)');
      for (let k = 0; k < 150; k++) { const x = 2 + r() * 96, y = 3 + r() * 74, [a, b, s] = this.at(i, x, y); if (k % 5) { g.strokeStyle = k % 2 ? '#6fb133' : '#c4ea6c'; g.lineWidth = s * .22; g.lineCap = 'round'; g.beginPath(); g.moveTo(a - s * .6, b - s * .7); g.lineTo(a, b); g.lineTo(a + s * .5, b - s * .9); g.stroke(); } else { g.fillStyle = ['#fff', '#fff27a', '#ff9db4'][k % 3]; for (const [p, q] of [[0, 0], [.9, .3], [-.7, .4]]) { g.beginPath(); g.arc(a + p * s, b + q * s, s * .3, 0, TAU); g.fill(); } } }
      // walls: back pen, sides, the gate wall (in front of the penned sheep) and the wall nearest you
      this.wall(g, i, W / 2 - px, y0, W / 2 + px, y0, r); this.wall(g, i, W / 2 - px, y0, W / 2 - px, 0, r); this.wall(g, i, W / 2 + px, y0, W / 2 + px, 0, r);
      const q = this.walls; this.wall(q, i, -1, 0, W / 2 - GATE, 0, r); this.wall(q, i, W / 2 + GATE, 0, W + 1, 0, r);
      for (const s of [-1, 1]) this.post(q, i, W / 2 + s * GATE);
      if (!wide || i === 0) this.wall(q, i, -1, 0, -1, H, r); this.wall(q, i, W + (wide && i === 0 ? 3 : 1), 0, W + (wide && i === 0 ? 3 : 1), H, r);
      this.wall(this.front, i, -1, H + 1, W + (wide && i === 0 ? 4 : 1), H + 1, r);
    }
  }
  post(g, i, x) { const [a, b, s] = this.at(i, x, .6); g.fillStyle = 'rgba(38,24,96,.3)'; g.fillRect(a - s * 3, b - s * .4, s * 3, s * .8); g.fillStyle = '#7c3f2a'; g.fillRect(a - s * .8, b - s * 7, s * 1.6, s * 7.2); g.fillStyle = '#c56f3f'; g.fillRect(a, b - s * 7, s * .8, s * 7.2); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(a, b - s * 7.3, s * 1.1, 0, TAU); g.fill(); }
  // A dry-stone wall: rough stones, stacked, with a row of caps on top.
  wall(g, i, x0, y0, x1, y1, r) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2.3), tone = ['#a99fbd', '#bdb2c8', '#978db1', '#cbbfcb'], side = x0 === x1;
    if (!side) { const a = this.at(i, x0, y0), b = this.at(i, x1, y1), s = a[2]; g.fillStyle = 'rgba(38,24,96,.26)'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(b[0] - s * 1.6, b[1] + s * 1.7); g.lineTo(a[0] - s * 1.6, a[1] + s * 1.7); g.fill(); g.fillStyle = '#5b5286'; g.fillRect(a[0], a[1] - s * 3.6, b[0] - a[0], s * 3.7); }
    for (let k = 0; k <= n; k++) {
      const [a, b, s] = this.at(i, x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n), ry = side ? .78 : .62;
      if (side) { g.fillStyle = 'rgba(38,24,96,.13)'; g.beginPath(); g.ellipse(a - s * 1.8, b, s * 2.2, s * 1.2, 0, 0, TAU); g.fill(); }
      for (let j = 0; j < 4; j++) { const x = a + (r() - .5) * s * .5 + (j % 2 && !side ? s * 1.1 : 0), y = b - s * (.5 + j * 1.05), rx = s * (1.05 + r() * .25), top = j === 3; g.fillStyle = '#5b5286'; g.beginPath(); g.ellipse(x, y + s * .14, rx * 1.08, s * (ry + .1), 0, 0, TAU); g.fill(); g.fillStyle = top ? '#ddd2d6' : tone[r() * 4 | 0]; g.beginPath(); g.ellipse(x + s * .06, y - s * .04, rx, s * ry * (top ? .8 : .9), (r() - .5) * .3, 0, TAU); g.fill(); }
    }
  }

  // looks: per field { f: Field, a: animation state }
  draw(looks, dark = 0) {
    const { c, w, h, dpr } = this, lay = g => c.drawImage(g.canvas, 0, 0, w, h); c.setTransform(dpr, 0, 0, dpr, 0, 0); lay(this.back);
    looks.forEach((k, i) => { for (let j = 0; j < k.f.n; j++) if (k.f.in[j]) this.animal(i, k, j); });
    lay(this.walls);
    for (const [i, k] of looks.entries()) { const list = [-1]; for (let j = 0; j < k.f.n; j++) if (!k.f.in[j]) list.push(j); const y = j => j < 0 ? k.f.dog.y : k.f.y[j]; list.sort((a, b) => y(a) - y(b)); for (const j of list) this.animal(i, k, j); }
    lay(this.front);
    if (dark) { c.fillStyle = `rgba(22,14,72,${dark})`; c.fillRect(0, 0, w, h); }
  }
  animal(i, k, j) {
    const { c } = this, f = k.f, x = j < 0 ? f.dog.x : f.x[j], y = j < 0 ? f.dog.y : f.y[j], [a, b, s] = this.at(i, x, y), z = s * (this.big || (this.wide ? 1.3 : 1.35));
    c.save(); c.translate(a, b); c.scale(z, z); if (j < 0) dog(c, k.dog, i ? COATS.pup : COATS.you); else sheep(c, k.sheep[j]); c.restore();
  }
}

// Turns the positions in a field into legs, faces and nerves.
export class Look {
  constructor(f) { this.f = f; this.dog = { face: 1, step: 0, speed: 0, wag: 0, nose: 0 }; this.sheep = Array.from({ length: f.n }, (_, i) => ({ face: i % 2 ? 1 : -1, step: i, speed: 0, fear: 0, graze: false, mood: i * 1.7 })); }
  tick(dt) {
    const { f, dog: d } = this, v = Math.hypot(f.dog.vx, f.dog.vy); d.speed += (Math.min(1, v / 20) - d.speed) * Math.min(1, dt * 12); d.step += dt * (4 + v * .62); d.wag += dt * (v < 2 ? 14 : 7); if (Math.abs(f.dog.vx) > 1.5) d.face = Math.sign(f.dog.vx); d.tongue = v > 12;
    for (let i = 0; i < f.n; i++) { const s = this.sheep[i], q = Math.hypot(f.vx[i], f.vy[i]); s.speed += (Math.min(1, q / 9) - s.speed) * Math.min(1, dt * 10); s.step += dt * (3 + q * 1.2); s.fear += (f.fear[i] - s.fear) * Math.min(1, dt * 8); if (Math.abs(f.vx[i]) > 1.2) s.face = Math.sign(f.vx[i]); s.mood += dt; s.graze = q < 1.3 && f.fear[i] < .05 && Math.sin(s.mood * .7) > -.2; }
  }
}
