// node test/measure.js [pups] [first seed]     Plays the whole seven-trial plan with fresh pups. Prints one JSON line per pup:
// after each night, how it does on 40 flocks it never practised on, and in which trial it first beats two stand-in players.
import { Pup, run } from '../src/learn.js'; import { Field, FLOCK, random } from '../src/field.js'; import { textbook } from '../src/textbook.js'; import { PLAN } from '../src/plan.js';
const [, , pups = 2, from = 1] = process.argv.map(Number), g = new Field(), o = [0, 0];
// "slow" is the textbook dog with a third of a second of delay, shaky aim and less speed. A rough guess at a person, not a measurement of one.
export function stand(kind, seed) { g.reset(seed); const q = [], r = random(seed + 1); let nx = 0, ny = 0; while (!g.over) { textbook(g, o, kind === 'slow' ? .75 : 1); if (kind === 'slow') { q.push([o[0], o[1]]); if (g.tick % 12 === 0) { nx = (r() - .5) * .9; ny = (r() - .5) * .9; } const p = q.length > 10 ? q.shift() : [0, 0]; g.step(p[0] + nx, p[1] + ny); } else g.step(o[0], o[1]); } return { penned: g.penned, t: g.t }; }
const beats = (p, h) => p.penned === FLOCK && h.penned === FLOCK ? p.t < h.t : p.penned > h.penned;
for (let i = 0; i < pups; i++) {
  const seed = from + i, p = new Pup(seed), row = { seed, all: [], sheep: [], secs: [], first: { textbook: 0, slow: 0 } }, t0 = performance.now();
  PLAN.forEach((n, day) => {
    while (p.tries < n) p.practise(); const b = p.brain; let all = 0, s = 0, t = 0; for (let e = 0; e < 40; e++) { const f = run(b, 9000 + e); s += f.penned; t += f.t; if (f.penned === FLOCK) all++; }
    row.all.push(all); row.sheep.push(+(s / 40).toFixed(1)); row.secs.push(+(t / 40).toFixed(1));
    const at = seed * 1000 + day, f = run(b, at), me = { penned: f.penned, t: f.t }; for (const k in row.first) if (!row.first[k] && beats(me, stand(k, at))) row.first[k] = day + 1;
  });
  row.time = +((performance.now() - t0) / 1000).toFixed(0); console.log(JSON.stringify(row));
}
