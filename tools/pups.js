// node tools/pups.js <seed>...     Trains pups exactly as the page would and says how each trial goes against the textbook dog.
// Saves what the film needs in dist/pup-<seed>.json
import fs from 'node:fs'; import { Pup, run } from '../src/learn.js'; import { Field } from '../src/field.js'; import { textbook } from '../src/textbook.js'; import { PLAN } from '../src/plan.js';
const g = new Field(), o = [0, 0], list = v => [...v].map(x => +x.toFixed(6));
for (const seed of process.argv.slice(2).map(Number)) {
  const p = new Pup(seed), days = { lost: [] }; let line = '';
  PLAN.forEach((n, day) => { const shows = []; while (p.tries < n) { const first = p.tries === PLAN[day - 1], s = p.practise(); if (first || p.tries === n) shows.push({ X: s.X.map(list), base: s.base, marks: s.marks }); }
    days[day] = { day, brain: list(p.brain), tries: n, shows }; const at = (seed + day * 7919) >>> 0; g.reset(at); while (!g.over) { textbook(g, o); g.step(o[0], o[1]); } line += ` ${g.penned}@${g.t.toFixed(0)}`; const f = run(p.brain, at); if (f.penned > g.penned || f.penned === g.penned && f.t < g.t) days.lost.push(day); line += `v${f.penned}@${f.t.toFixed(0)}`; });
  fs.writeFileSync(new URL(`../dist/pup-${seed}.json`, import.meta.url), JSON.stringify(days)); console.log(seed, line);
}
