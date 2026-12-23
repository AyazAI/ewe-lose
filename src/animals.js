// Sheep and dogs, drawn with a few shapes each. Everything is in metres; the caller has already scaled and placed the canvas.
const TAU = Math.PI * 2, SHADE = '#c9bfe2', WOOL = '#fffaf0', FACE = '#2b2340', SHADOW = 'rgba(38,24,96,.3)';
const FLEECE = [[-2.1, -.1, 1.15], [-1.3, -1, 1.15], [0, -1.35, 1.2], [1.2, -1, 1.15], [1.9, -.1, 1.05], [1.1, .65, 1.1], [-.2, .75, 1.15], [-1.4, .6, 1.1]];
const dot = (c, x, y, rx, ry = rx, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fill(); };
const line = (c, w, ...p) => { c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };

// a: { face: -1..1 which way it looks, step: leg phase, fear: 0..1, speed: 0..1, look: 0..1 grazing }
export function sheep(c, a) {
  const hop = Math.abs(Math.sin(a.step)) * .55 * a.speed;
  c.fillStyle = SHADOW; dot(c, -1.1, .35, 3.5, .95);
  c.save(); c.scale(a.face < 0 ? -1 : 1, 1); c.translate(0, -2.7 - hop);
  c.strokeStyle = FACE; c.lineCap = 'round';
  for (const [x, p] of [[-1.5, 0], [-.7, 2], [.9, 3.1], [1.6, 1.2]]) { const k = Math.sin(a.step + p) * .9 * a.speed; line(c, .55, x, .8, x + k, 2.6 + hop - Math.max(0, Math.cos(a.step + p)) * .5 * a.speed); }
  c.fillStyle = SHADE; for (const [x, y, r] of FLEECE) dot(c, x, y, r); dot(c, 0, -.2, 2.2, 1.4);
  c.fillStyle = WOOL; for (const [x, y, r] of FLEECE) if (y < .3) dot(c, x + .16, y - .14, r * .86); dot(c, .2, -.5, 2, 1.1);
  const down = a.graze ? 1.5 : -.35 - a.fear * .5, hx = 2.75, hy = down;
  c.fillStyle = FACE; dot(c, hx - .75, hy - .45, .75, .32, -.5 + a.fear * .7); dot(c, hx + .1, hy + .15, .78, 1.12, -.45); 
  c.fillStyle = WOOL; dot(c, hx - .25, hy - .95, .72, .5);
  c.fillStyle = '#fff'; const e = .24 + a.fear * .2; dot(c, hx + .2, hy - .1, e); c.fillStyle = '#17102b'; dot(c, hx + .27, hy - .08, .13);
  c.restore();
}

export const COATS = {
  you: { fur: '#2a2440', lit: '#4a4370', white: '#fffaf0', cloth: '#ef3b36', size: 1.12, head: 1, ear: 0 },
  pup: { fur: '#a8481c', lit: '#d4702e', white: '#fffaf0', cloth: '#ffd02e', size: .98, head: 1.32, ear: 1 },
};
export function dog(c, a, k) {
  const g = a.step, v = a.speed, lift = Math.max(0, Math.sin(g)) * .8 * v, S = k.size;
  c.fillStyle = SHADOW; dot(c, -1.1, .3, 4 * S, .95);
  c.save(); c.scale((a.face < 0 ? -1 : 1) * S, S); c.translate(0, -2.5 - lift + (1 - v) * .15); c.rotate(Math.cos(g) * .1 * v); c.lineCap = c.lineJoin = 'round';
  // tail
  const w = Math.sin(a.wag) * .7; c.strokeStyle = k.fur; line(c, 1, -2.6, -.3, -3.7, -.1 + w * .3, -4.6, -.9 + w); c.strokeStyle = k.white; line(c, .9, -4.6, -.9 + w, -4.9, -1.25 + w);
  // legs: reach out and gather, like a gallop
  const leg = (x, p, far) => { const s = Math.sin(g + p) * 1.9 * v, up = Math.max(0, Math.cos(g + p)) * .7 * v; c.strokeStyle = k.fur; line(c, .85, x, .4, x + s * .5, 1.4); c.strokeStyle = far ? SHADE : k.white; line(c, .62, x + s * .5, 1.4, x + s, 2.4 + lift * .7 - up); };
  leg(-1.8, .5, 1); leg(1.7, 2.7, 1);
  c.fillStyle = k.fur; dot(c, -1.5, -.25, 1.65, 1.25); dot(c, 0, -.2, 2.6, 1.12); dot(c, 1.5, -.3, 1.5, 1.2);
  c.fillStyle = k.lit; dot(c, -.6, -.85, 2.2, .38, .04);
  c.fillStyle = k.white; dot(c, 2, .1, 1.05, 1.1, .3);
  leg(-2.1, 0); leg(1.9, 3.2);
  // scarf and head
  c.fillStyle = k.cloth; dot(c, 2.35, -.75, .95, .8, .9); c.beginPath(); c.moveTo(1.9, -.4); c.lineTo(3.1, -.2); c.lineTo(2.2, 1); c.fill();
  c.translate(3.1, -1.5); c.scale(k.head, k.head); c.rotate(a.nose || 0);
  c.fillStyle = k.fur; dot(c, 0, 0, 1.08, .92);
  c.fillStyle = k.white; dot(c, .95, .25, .85, .45, .12); dot(c, .45, -.35, .22, .6, .7);
  c.fillStyle = '#17102b'; dot(c, 1.72, .08, .23, .2);
  c.fillStyle = k.fur; if (k.ear) { dot(c, -.55, -.35, .42, .85, .45 + Math.cos(g) * .3 * v); } else { c.beginPath(); c.moveTo(-.85, -.4); c.lineTo(-.65, -1.6); c.lineTo(.15, -.75); c.fill(); }
  c.fillStyle = '#fff'; dot(c, .42, -.18, .27); c.fillStyle = '#17102b'; dot(c, .5, -.16, .16);
  if (a.tongue) { c.fillStyle = '#ff7d92'; dot(c, 1.1, .85, .24, .45, .3); }
  c.restore();
}
