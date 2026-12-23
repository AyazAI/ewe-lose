// Films a real match for the README and X, and makes card.png. The pup's brains come from tools/pups.js, untouched.
// node tools/film.js <pup seed> <folder> [shard] [shards] [every]     (needs playwright, and node build.js first)
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)(process.env.PW || 'playwright'), [, , seed, dir, shard = 0, shards = 1, every = 1] = process.argv, FPS = 30, S = 720, BAR = 104;
const days = JSON.parse(fs.readFileSync(new URL(`../dist/pup-${seed}.json`, import.meta.url))), url = 'file://' + new URL('../index.html', import.meta.url).pathname;
const b = await chromium.launch(), open = async (w, h, d) => { const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: d }); p.on('pageerror', e => { console.error(e); process.exit(1); }); await p.addInitScript(([seed, days]) => { window.FILM = true; window.SEED = +seed; window.DAYS = days; let a = 7; Math.random = () => (a = a * 16807 % 2147483647) / 2147483647; }, [seed, days]); await p.goto(url); await p.evaluate(() => document.fonts.ready); return p; };
const p = await open(S, S, 1.5);
await p.evaluate(([W, BAR, FPS]) => {
  const st = document.createElement('style'); st.textContent = `#mute,#say,#card,#intro{display:none!important}#view{height:${W - BAR}px;bottom:auto}#cap{position:fixed;left:0;right:0;bottom:0;height:${BAR}px;display:grid;place-items:center;text-align:center;padding:0 30px 6px;font:34px/1.1 Caprasimo;background:#241a52;color:#fffaf0;text-wrap:balance;z-index:5}#cap.fin{background:#ffd02e;color:#241a52}#night h2{font-size:46px}#night{padding-top:14px}`; document.head.append(st);
  const cap = document.createElement('p'); cap.id = 'cap'; document.body.append(cap); const { S, scene, step, trial, toNight } = EL; scene.big = 1.5; scene.size(W, W - BAR, 1.5); S.auto = true;
  const say = (t, gold) => { cap.textContent = t; cap.className = gold ? 'fin' : ''; }, day = d => { S.day = d; for (let i = 0; i < d; i++) S.results[i] ??= DAYS.lost.includes(i) ? 'pup' : 'you'; trial(); S.t = -.35; };
  const run = function* (sec, until) { for (let i = 0; i < sec * FPS; i++) { if (until?.()) return; step(1 / FPS); yield; } };
  const night = function* (d, from, sec) { S.day = d - 1; toNight(); S.dark = .6; step(.3); for (let i = 0; i < 3 && EL.night && EL.night.k < from; i++) EL.night.next(); yield* run(sec, () => S.mode !== 'night'); };
  window.story = (function* () {
    say('The pup on the right has never seen a sheep.'); day(0); yield* run(4.6);
    say('It has no idea what it’s doing.'); yield* run(4.4);
    say('So it practises. All night.'); yield* night(1, 0, 4.9);
    say('Trial 2. It has learned to stay out of the way.'); day(1); yield* run(4.4);
    say('More nights.'); yield* night(3, 1, 4.9);
    say(window.MID); day(3); while (S.t < 6) step(1 / FPS); EL.log.length = 0; yield* run(window.MIDLEN, () => S.mode === 'after'); yield* run(.6);
    say('More nights.'); yield* night(6, 1, 4.9);
    say('9,600 practice runs later.'); day(6); yield* run(20, () => S.mode === 'after'); 
    say('Nobody told it how. Ewe lose.', 1); const f = EL.fields; for (let i = 0; i < 3 * FPS; i++) { for (const l of EL.looks) l.tick(1 / FPS); for (const v of f) { v.over = false; v.tick = 5; v.step(0, 0); } yield; }
  })();
  window.nextFrame = () => !story.next().done;
}, [S, BAR, FPS]);
await p.evaluate(([a, b]) => { window.MID = a; window.MIDLEN = b; }, [process.env.MID || 'Trial 4. Hang on.', +(process.env.MIDLEN || 9)]);
const marks = []; let k = 0; for (; ; k++) { const mine = k % shards == shard && Math.floor(k / shards) % every === 0, [go, ev] = await p.evaluate(m => { const g = nextFrame(); if (g && m) EL.draw(); return [g, EL.log.splice(0)]; }, mine); if (!go) break; for (const s of ev) marks.push([k / FPS, ...s]); if (mine) await p.screenshot({ path: `${dir}/${String(k).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 }); }
if (+shard === 0) {
  console.log(k, 'frames', k / FPS, 's');
  const wav = await p.evaluate(async ([marks, len]) => { const ac = new OfflineAudioContext(1, 44100 * len, 44100); for (const [t, s, i] of marks) EL.render(ac, s, i, t + .001); const d = (await ac.startRendering()).getChannelData(0); let o = ''; for (let i = 0; i < d.length; i++) { const v = Math.max(-1, Math.min(1, d[i] * 1.6)) * 32767 & 65535; o += String.fromCharCode(v & 255, v >> 8); } return btoa(o); }, [marks, k / FPS]); fs.writeFileSync(dir + '/sound.raw', Buffer.from(wav, 'base64'));
  const c = await open(1200, 630, 1); await c.evaluate(() => { const st = document.createElement('style'); st.textContent = '#mute,#say,#intro,header{display:none!important}#card{top:auto;bottom:34px;translate:-50% 0;width:1000px;padding:20px 40px 26px;display:flex;align-items:center;gap:38px;text-align:left}#card div{display:none!important}#card h1{font-size:78px;white-space:nowrap;flex:none}#card p{font-size:27px;line-height:1.3;margin:0;font-weight:700;text-wrap:wrap}'; document.head.append(st); const { S, step } = EL; S.auto = true; S.day = 4; EL.trial(); S.t = 0; EL.scene.big = 1.5; for (let i = 0; i < 30 * 5; i++) step(1 / 30); document.body.dataset.mode = 'title'; const q = document.getElementById('card'); q.hidden = false; document.getElementById('title').textContent = 'Ewe Lose'; document.getElementById('text').textContent = 'You herd one flock. A pup that has never seen a sheep learns to herd the other.'; EL.draw(); });
  await c.screenshot({ path: new URL('../card.png', import.meta.url).pathname });
}
await b.close();
