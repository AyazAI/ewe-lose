import { Field, LIMIT, FLOCK, DT } from './field.js';
import { think } from './brain.js';
import { textbook } from './textbook.js';
import { Scene, Look } from './scene.js';
import { Night } from './night.js';
import { PLAN } from './plan.js';
import { render } from './sound.js';

const $ = id => document.getElementById(id), FILM = window.FILM, NUM = new Intl.NumberFormat('en-US');
const canvas = $('view'), scene = new Scene(canvas), fields = [new Field(), new Field()], looks = fields.map(f => new Look(f)), log = [];
const S = { mode: 'title', day: 0, results: [], days: {}, tries: 0, clock: 0, auto: false, seed: 0, t: 0, dark: 0, fin: 0 };
let worker = null, night = null, ac = null, muted = false, pointer = null, stick = null; const keys = new Set(), a = [0, 0], b = [0, 0];

function newPup() {
  worker?.terminate(); S.days = {}; S.results = []; S.day = 0; S.tries = 0; S.beaten = false; S.seed = FILM ? window.SEED : Math.random() * 1e9 | 0;
  if (FILM) { S.days = window.DAYS; return; }
  worker = new Worker(URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' })));
  worker.onmessage = ({ data: d }) => { S.tries = d.tries; if (d.brain) S.days[d.day] = d; };
  worker.postMessage({ seed: S.seed });
}
const practise = day => { if (worker && day < PLAN.length) worker.postMessage({ day, until: PLAN[day] }); };

export function sound(kind, i) { log.push([kind, i]); if (ac && !muted && !FILM) render(ac, kind, i); }
function setup(seed) { for (const f of fields) f.reset(seed); S.seen = [0, 0]; }

const ui = (mode, title = '', text = '', main = '', other = '') => {
  document.body.dataset.mode = mode; S.mode = mode; $('card').hidden = !title;
  $('title').textContent = title; $('text').textContent = text; $('go').textContent = main; $('go').hidden = !main; $('alt').textContent = other; $('alt').hidden = !other;
};
function rosettes() { $('days').replaceChildren(...PLAN.map((_, i) => { const e = document.createElement('i'), r = S.results[i]; e.className = r || (i === S.day ? 'now' : ''); e.title = `Trial ${i + 1}${r ? ': ' + (r === 'you' ? 'you won' : r === 'pup' ? 'the pup won' : 'a draw') : ''}`; return e; })); }

export function title() { setup(FILM ? 5 : 77); ui('title', 'Ewe Lose', 'Herd your flock into the pen before the pup next door does. The pup has never seen a sheep. But every night it practises.', 'Start', 'Just watch'); rosettes(); }
export function trial() {
  setup((S.seed + S.day * 7919) >>> 0); S.t = -2.4; S.fin = 0; S.alone = false; ui('trial'); $('say').textContent = S.auto ? '' : S.day ? '' : matchMedia('(pointer:coarse)').matches ? 'Drag anywhere to run' : 'Your dog runs to the mouse. Arrow keys work too';
  $('trial').textContent = `Trial ${S.day + 1}`; $('prep').textContent = S.day ? `The pup has now practised ${NUM.format(PLAN[S.day])} times` : 'The pup has never seen a sheep'; rosettes(); practise(S.day + 1); hud();
}
function finish() {
  const [y, p] = fields.map(f => f.penned), r = S.alone || y > p ? 'you' : y === p ? 'draw' : 'pup'; S.results[S.day] = r; S.mode = 'after'; S.fin = 0; if (!S.alone) sound(r === 'pup' ? 'lose' : 'win'); rosettes();
}
function report() {
  const r = S.results[S.day], [y, p] = fields.map(f => f.penned), t = Math.round(fields[0].t), last = S.day === PLAN.length - 1, runs = NUM.format(PLAN[S.day]), won = S.results.filter(v => v === 'you').length, me = S.auto ? 'The textbook dog' : 'You';
  if (r === 'pup' && !S.beaten) { S.beaten = true; S.lostAt = S.day; ui('over', S.auto ? 'Textbook loses' : 'Ewe lose', 'Beaten by a pup that has never seen a sheep. It got lucky. Probably.', last ? 'New pup' : 'Next night', 'Share'); if (S.day) $('text').textContent = `It took the pup ${runs} practice runs to beat ${S.auto ? 'the textbook' : 'you'}. ${S.day === 1 ? 'Yesterday' : `${['', '', 'Two', 'Three', 'Four', 'Five', 'Six'][S.day]} nights ago`} it had never seen a sheep.`; }
  else if (last) ui('over', S.beaten ? 'That’s the pup grown up' : 'Top dog', S.beaten ? `${me} won ${won} of 7. It started with nothing and practised ${runs} times.` : `The pup practised ${runs} times and still couldn’t beat ${S.auto ? 'the textbook' : 'you'}.`, 'New pup', 'Share');
  else ui('over', r === 'draw' ? 'A draw' : r === 'pup' ? 'The pup wins again' : S.auto ? 'Textbook wins' : 'You win', r === 'pup' ? `${p} sheep to ${y}, and it’s still practising.` : `${y < FLOCK ? `${y} sheep to ${p}.` : p === FLOCK ? `${S.auto ? 'It' : 'You'} took ${t} seconds, the pup took ${Math.round(fields[1].t)}.` : `All 12 in ${t} seconds. By the whistle the pup had ${p || "none"}.`} Now the pup gets a night to practise.`, 'Next night');
}
export function toNight() { S.day++; S.wait = 0; night = null; ui('night'); $('nightTitle').textContent = `Night ${S.day}`; sound('night'); hud(); }
function share() {
  const row = S.results.map(r => r === 'you' ? '🏆' : r === 'pup' ? '🐶' : '🤝').join(''), text = S.beaten ? `This pup needed ${NUM.format(PLAN[S.lostAt])} practice runs to out-herd me.\n${row}` : `${NUM.format(PLAN[S.day])} practice runs and the pup still can’t out-herd me.\n${row}`, url = location.protocol === 'file:' ? 'https://ayazai.github.io/ewe-lose/' : location.href.split(/[?#]/)[0];
  if (navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({ text, url }).catch(() => {}); else navigator.clipboard?.writeText(`${text}\n${url}`).then(() => { $('alt').textContent = 'Copied'; }, () => { $('alt').textContent = 'Couldn’t copy'; });
}

let shown = '';
function hud() {
  const [y, p] = fields.map(f => f.penned), left = Math.ceil(LIMIT - Math.max(fields[0].t, fields[1].t)), now = `${y},${p},${left},${S.mode},${S.t < 0},${S.t > 5},${S.alone},${S.tries}`; if (now === shown) return; shown = now;
  $('you').textContent = `${y}/${FLOCK}`; $('pup').textContent = `${p}/${FLOCK}`; $('time').textContent = left; $('meName').textContent = S.auto ? 'Textbook' : 'You';
  $('intro').hidden = !(S.mode === 'trial' && S.t < 0); if (S.mode === 'trial' && S.alone) $('say').textContent = 'You’re done. The pup has until the whistle'.replace('You’re', S.auto ? 'Textbook is' : 'You’re'); else if (S.t > 5 || S.mode !== 'trial') $('say').textContent = '';
}

function steer() {
  const d = fields[0].dog; a[0] = a[1] = 0;
  if (S.auto) return textbook(fields[0], a, 1);
  const L = keys.has('ArrowLeft') || keys.has('a'), R = keys.has('ArrowRight') || keys.has('d'), U = keys.has('ArrowUp') || keys.has('w'), D = keys.has('ArrowDown') || keys.has('s');
  if (L || R || U || D) { a[0] = R - L; a[1] = D - U; pointer = null; }
  else if (stick) { const k = 46; a[0] = (stick.x - stick.x0) / k; a[1] = (stick.y - stick.y0) / k; }
  else if (pointer) { const p = scene.toField(...pointer), x = p[0] - d.x, y = p[1] - d.y; a[0] = x / 7; a[1] = y / 7; }
  return a;
}
let carry = 0;
export function step(dt) {
  S.clock += dt; for (const l of looks) l.tick(dt);
  if (S.mode === 'title') { carry += dt; while (carry >= DT) { carry -= DT; for (const f of fields) { f.step(0, 0); f.tick = 0; } } }
  if (S.mode === 'trial') {
    S.t += dt; if (S.t >= 0) { carry += dt * (S.alone ? 6 : 1); // once you're done, the pup carries on to the whistle at six times the speed
      while (carry >= DT && S.mode === 'trial') { carry -= DT;
      if (!S.alone) { steer(); fields[0].step(a[0], a[1]); } const br = S.days[S.day]?.brain; if (br) { think(br, fields[1], b); fields[1].step(b[0], b[1]); }
      fields.forEach((f, i) => { while (S.seen[i] < f.penned) sound('pen', S.seen[i]++); if (!i || f.tick % 2) for (let j = 0; j < f.n; j++) if (f.fear[j] > .95 && Math.random() < .004) sound('baa', j); });
      if (fields[0].tick === 20) sound('bark');
      if (fields[0].penned === FLOCK && !S.alone) { S.alone = true; sound('win'); }
      if (fields[1].over || !S.alone && fields[0].over) finish();
    } }
  }
  if (S.mode === 'after') { S.fin += dt; if (S.fin > 1.5) report(); }
  if (S.mode === 'night') {
    S.wait += dt; S.dark = Math.min(1, S.dark + dt * 2.2); const d = S.days[S.day];
    if (!night && d && S.dark >= 1) night = new Night(d.shows);
    if (night) { night.step(dt); if (night.over) { night = null; trial(); } }
    const from = PLAN[S.day - 1], to = PLAN[S.day]; $('nightText').textContent = night ? night.pick ? 'The best half become tomorrow’s pup' : `Practice run ${NUM.format(night.k ? to : from + 96)}. Same flock, 32 slightly different pups` : `Practising. ${NUM.format(Math.max(from, S.tries))} of ${NUM.format(to)}`;
  } else S.dark = Math.max(0, S.dark - dt * 1.8);
  hud();
}
export function draw() {
  scene.draw(looks, S.dark * .9); const { c, w, h } = scene;
  if (S.mode === 'night' && night) night.draw(c, w, h, scene.wide ? h * .2 : h * .17, h - 14);
  if (stick && S.mode === 'trial') { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.beginPath(); c.arc(stick.x0, stick.y0, 46, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,255,255,.85)'; const m = Math.hypot(stick.x - stick.x0, stick.y - stick.y0), k = m > 46 ? 46 / m : 1; c.beginPath(); c.arc(stick.x0 + (stick.x - stick.x0) * k, stick.y0 + (stick.y - stick.y0) * k, 19, 0, 7); c.fill(); }
}

const wake = () => { if (!ac) try { ac = new AudioContext(); } catch { } ac?.resume?.(); };
function go() { wake(); if (S.mode === 'title') { S.auto = false; trial(); } else if (S.day === PLAN.length - 1) { newPup(); title(); } else toNight(); }
$('go').onclick = go;
$('alt').onclick = () => { wake(); if (S.mode === 'title') { S.auto = true; trial(); } else share(); };
$('mute').onclick = () => { muted = !muted; $('mute').setAttribute('aria-pressed', muted); $('mute').textContent = muted ? 'Sound off' : 'Sound on'; };
$('night').onclick = () => { if (night) night.over = true; };
addEventListener('keydown', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (/^Arrow|^[wasd]$/.test(k)) { keys.add(k); if (S.mode === 'trial') e.preventDefault(); } });
addEventListener('keyup', e => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key)); addEventListener('blur', () => keys.clear());
canvas.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') pointer = [e.clientX, e.clientY]; else { stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); } });
canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') pointer = [e.clientX, e.clientY]; else if (stick && e.pointerId === stick.id) { stick.x = e.clientX; stick.y = e.clientY; } });
for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, e => { if (stick && e.pointerId === stick.id) stick = null; });

const fit = () => { scene.size(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); draw(); };
if (!FILM) { addEventListener('resize', fit); }
newPup(); scene.size(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); title(); draw();
window.EL = { S, fields, scene, step, draw, trial, title, log, render, toNight, looks, ui, get night() { return night; } };
if (!FILM && !window.HOLD) { let last = performance.now(); const loop = now => { step(Math.min(.05, (now - last) / 1000)); last = now; draw(); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
