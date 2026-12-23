// node test/test.js   Quick checks, including one pup learning to herd from nothing. Takes about half a minute.
import assert from 'node:assert/strict'; import fs from 'node:fs';
import { Field, FLOCK, LIMIT, W, H } from '../src/field.js'; import { Pup, run, ROUND } from '../src/learn.js'; import { SIZE, think } from '../src/brain.js'; import { textbook } from '../src/textbook.js';
const ok = (name, f) => { f(); console.log('ok  ' + name); };
ok('the same seed gives the same flock and the same run', () => { const p = new Pup(3).brain, a = run(p, 5, new Field()), b = run(p, 5, new Field()); assert.deepEqual([...a.x, a.dog.x], [...b.x, b.dog.x]); });
ok('left alone, sheep stay out of the pen, inside the walls', () => { for (let s = 0; s < 30; s++) { const f = new Field().reset(s); while (!f.over) f.step(0, 0); assert.equal(f.penned, 0); for (let i = 0; i < FLOCK; i++) assert(f.x[i] > 0 && f.x[i] < W && f.y[i] > 0 && f.y[i] < H); } });
ok('no dog can run faster than another by asking for more', () => { const a = new Field().reset(1), b = new Field().reset(1); for (let i = 0; i < 30; i++) { a.step(1, 0); b.step(99, 0); } assert.equal(a.dog.x, b.dog.x); });
ok('the textbook rule can pen the flock', () => { let n = 0; const f = new Field(), o = [0, 0]; for (let s = 0; s < 20; s++) { f.reset(9000 + s); while (!f.over) { textbook(f, o); f.step(o[0], o[1]); } n += f.penned === FLOCK; } assert(n >= 18, n + ' of 20'); });
ok('the learner never imports the textbook rule', () => { for (const f of ['learn', 'brain', 'field', 'worker', 'night']) assert(!/textbook/.test(fs.readFileSync(new URL(`../src/${f}.js`, import.meta.url), 'utf8'))); });
ok('a fresh pup pens almost nothing, and learns to pen almost everything', () => {
  const pup = new Pup(12), exam = () => { let n = 0; for (let s = 0; s < 20; s++) n += run(pup.brain, 9000 + s).penned; return n / 20; }; assert.equal(pup.brain.length, SIZE);
  const before = exam(); while (pup.tries < 6720) pup.practise(); const after = exam(); console.log(`    before ${before} of 12, after ${pup.tries} practice runs ${after} of 12`); assert(before < 2 && after > 10);
});
