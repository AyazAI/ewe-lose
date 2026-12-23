// The world: one field, twelve sheep, one dog, one gate. You and the pup play by exactly these rules.
export const W = 100, H = 80, FLOCK = 12, GATE = 9, LIMIT = 45, HZ = 30, DT = 1 / HZ;
const DOG_SPEED = 27, DOG_GRIP = 9, SCARE = 25, PANIC = 7.5;

export function random(seed) { // mulberry32
  let a = seed >>> 0;
  return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

export class Field {
  constructor(n = FLOCK) {
    this.n = n;
    for (const k of ['x', 'y', 'vx', 'vy', 'fear', 'homeX', 'homeY']) this[k] = new Float64Array(n);
    this.in = new Uint8Array(n);
    this.dog = { x: 0, y: 0, vx: 0, vy: 0 };
  }

  reset(seed) {
    const r = this.r = random(seed), { n, dog } = this;
    const cx = 24 + r() * 52, cy = 32 + r() * 22;
    for (let i = 0; i < n; i++) {
      const a = r() * 6.283, d = 4 + 15 * Math.sqrt(r());
      this.x[i] = Math.min(W - 6, Math.max(6, cx + Math.cos(a) * d)); this.y[i] = Math.min(H - 14, Math.max(14, cy + Math.sin(a) * d * .8));
      this.vx[i] = this.vy[i] = this.fear[i] = this.in[i] = 0;
    }
    dog.x = 50; dog.y = H - 5; dog.vx = dog.vy = 0;
    this.tick = 0; this.penned = 0; this.over = false; this.events = 0;
    return this;
  }
  get t() { return this.tick * DT; }

  // ax, ay: where the dog wants to go, as a vector no longer than 1.
  step(ax, ay) {
    if (this.over) return;
    const { n, x, y, vx, vy, fear, dog, r } = this, inn = this.in;
    const m = Math.hypot(ax, ay); if (m > 1) { ax /= m; ay /= m; }
    dog.vx += (ax * DOG_SPEED - dog.vx) * DOG_GRIP * DT; dog.vy += (ay * DOG_SPEED - dog.vy) * DOG_GRIP * DT;
    dog.x += dog.vx * DT; dog.y += dog.vy * DT;
    if (dog.x < 2) { dog.x = 2; dog.vx = 0; } if (dog.x > W - 2) { dog.x = W - 2; dog.vx = 0; }
    if (dog.y < 2) { dog.y = 2; dog.vy = 0; } if (dog.y > H - 2) { dog.y = H - 2; dog.vy = 0; }

    for (let i = 0; i < n; i++) {
      if (inn[i]) { this.graze(i); continue; }
      let gx = 0, gy = 0, sx = 0, sy = 0, k = 0;
      for (let j = 0; j < n; j++) {
        if (j === i || inn[j]) continue;
        const dx = x[j] - x[i], dy = y[j] - y[i], d2 = dx * dx + dy * dy;
        if (d2 < 24 * 24) { gx += dx; gy += dy; k++; }
        if (d2 < 20.25) { const d = Math.sqrt(d2) + 1e-6, p = (4.5 - d) / 4.5 / d; sx -= dx * p; sy -= dy * p; }
      }
      const dx = x[i] - dog.x, dy = y[i] - dog.y, d = Math.hypot(dx, dy) + 1e-6;
      const scare = d < SCARE ? 1 - d / SCARE : 0, panic = d < PANIC ? 1 : 0;
      fear[i] = Math.max(fear[i] - DT * .9, scare * 1.25, panic); if (fear[i] > 1) fear[i] = 1;
      const f = fear[i];
      // Frightened sheep bunch together. Crowd one and it forgets the flock and bolts.
      let tx = sx * 9, ty = sy * 9;
      if (k) { const g = Math.hypot(gx, gy) + 1e-6, pull = Math.min(1, g / k / 9) * (panic ? 0 : f > .08 ? 6.5 : .5); tx += gx / g * pull; ty += gy / g * pull; }
      const run = scare ? 4 + 13 * scare + 7 * panic : 0; tx += dx / d * run; ty += dy / d * run;
      // Fences.
      const e = 6, gateway = Math.abs(x[i] - W / 2) < GATE;
      if (x[i] < e) tx += (e - x[i]) * 2.4; if (x[i] > W - e) tx -= (x[i] - W + e) * 2.4;
      if (y[i] > H - e) ty -= (y[i] - H + e) * 2.4;
      if (y[i] < e && !gateway) ty += (e - y[i]) * 2.4;
      if (gateway && y[i] < 12 && f > .05) { ty -= 5; tx += (W / 2 - x[i]) * .5; }
      const w = 1.6 * (f < .08 ? 1 : .8); tx += (r() - .5) * w * 6; ty += (r() - .5) * w * 6;
      const s = Math.hypot(tx, ty), cap = 1.2 + f * 13 + panic * 5; if (s > cap) { tx *= cap / s; ty *= cap / s; }
      vx[i] += (tx - vx[i]) * 5 * DT; vy[i] += (ty - vy[i]) * 5 * DT;
      x[i] += vx[i] * DT; y[i] += vy[i] * DT;
      if (x[i] < 1.5) x[i] = 1.5; if (x[i] > W - 1.5) x[i] = W - 1.5; if (y[i] > H - 1.5) y[i] = H - 1.5;
      if (y[i] < 1.5) {
        if (gateway) { inn[i] = 1; const c = this.penned++; this.homeX[i] = W / 2 + ((c % 6) - 2.5) * 3.7 + (r() - .5); this.homeY[i] = -4.2 - (c / 6 | 0) * 4 - r(); } else y[i] = 1.5;
      }
    }
    this.tick++;
    if (this.penned === n || this.tick >= LIMIT * HZ) this.over = true;
  }
  graze(i) { const { x, y, vx, vy } = this; vx[i] = (this.homeX[i] - x[i]) * 2; vy[i] = (this.homeY[i] - y[i]) * 2; x[i] += vx[i] * DT; y[i] += vy[i] * DT; this.fear[i] = 0; }
}
