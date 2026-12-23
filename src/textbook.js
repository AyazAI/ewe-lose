// The rule from the shepherding paper by Strömbom et al. (2014): collect the stray, otherwise drive from behind.
// The pup never sees this. It stands in for a player in tests, in the video, and when you press "Just watch".
import { W } from './field.js';
export function textbook(f, out, skill = 1) {
  let cx = 0, cy = 0, k = 0, far = -1, fd = 0; const { n, x, y, dog } = f;
  for (let i = 0; i < n; i++) if (!f.in[i]) { cx += x[i]; cy += y[i]; k++; }
  cx /= k || 1; cy /= k || 1;
  for (let i = 0; i < n; i++) if (!f.in[i]) { const d = Math.hypot(x[i] - cx, y[i] - cy); if (d > fd) { fd = d; far = i; } }
  const size = 3.2 * Math.sqrt(k) + 4; let gx, gy, hx, hy;
  if (fd > size && far >= 0) { hx = x[far]; hy = y[far]; gx = cx; gy = cy; } else { hx = cx; hy = cy; gx = W / 2; gy = -4; }
  const ux = hx - gx, uy = hy - gy, u = Math.hypot(ux, uy) + 1e-6, back = fd > size ? 9 : Math.min(fd, size) * .5 + 8;
  let tx = hx + ux / u * back, ty = hy + uy / u * back;
  // Go around the flock, not through it.
  const dx = tx - dog.x, dy = ty - dog.y, d = Math.hypot(dx, dy) + 1e-6; let ax = dx / Math.max(d, 5), ay = dy / Math.max(d, 5);
  const ox = dog.x - cx, oy = dog.y - cy, o = Math.hypot(ox, oy) + 1e-6, keep = Math.min(fd, size) + 9;
  if (o < keep + 3 && d > 6) { const s = Math.sign(ox * dy - oy * dx) || 1, w = Math.min(1, Math.max(0, (keep + 3 - o) / 6)); ax = ax * (1 - w) + (-oy / o * s + ox / o * .4) * w; ay = ay * (1 - w) + (ox / o * s + oy / o * .4) * w; }
  out[0] = ax * skill; out[1] = ay * skill; return out;
}
