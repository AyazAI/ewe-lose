// The pup's brain: one small neural network. In: where things are. Out: which way to run.
import { W, H } from './field.js';
export const IN = 13, HID = 12, OUT = 2, SIZE = (IN + 1) * HID + (HID + 1) * OUT;
const x = new Float64Array(IN), h = new Float64Array(HID);

export function sense(f) {
  let cx = 0, cy = 0, k = 0, far = -1, fd = -1, near = -1, nd = 1e9; const { n, dog } = f;
  for (let i = 0; i < n; i++) if (!f.in[i]) { cx += f.x[i]; cy += f.y[i]; k++; const d = (f.x[i] - dog.x) ** 2 + (f.y[i] - dog.y) ** 2; if (d < nd) { nd = d; near = i; } }
  if (!k) return x.fill(0);
  cx /= k; cy /= k;
  for (let i = 0; i < n; i++) if (!f.in[i]) { const d = (f.x[i] - cx) ** 2 + (f.y[i] - cy) ** 2; if (d > fd) { fd = d; far = i; } }
  const S = 1 / 25;
  x[0] = (cx - dog.x) * S; x[1] = (cy - dog.y) * S;               // the middle of the flock
  x[2] = (f.x[far] - dog.x) * S; x[3] = (f.y[far] - dog.y) * S;   // the sheep furthest from the others
  x[4] = (f.x[near] - dog.x) * S; x[5] = (f.y[near] - dog.y) * S; // the nearest sheep
  x[6] = (W / 2 - dog.x) * S; x[7] = -dog.y * S;                  // the gate
  x[8] = Math.sqrt(fd) * S; x[9] = Math.exp(-Math.sqrt(nd) / 10); // how spread out they are, how close it is
  x[10] = k / n; x[11] = dog.vx / 27; x[12] = dog.vy / 27;
  return x;
}
export function think(p, f, out) {
  sense(f); let k = 0;
  for (let j = 0; j < HID; j++) { let s = p[k++]; for (let q = 0; q < IN; q++) s += p[k++] * x[q]; h[j] = Math.tanh(s); }
  for (let j = 0; j < OUT; j++) { let s = p[k++]; for (let q = 0; q < HID; q++) s += p[k++] * h[q]; out[j] = Math.tanh(s); }
  return out;
}
