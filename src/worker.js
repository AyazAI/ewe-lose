// The pup practises in here, away from the drawing, so the game stays smooth.
import { Pup, ROUND } from './learn.js';
let pup = null;
onmessage = ({ data: d }) => {
  if (d.seed !== undefined) { pup = new Pup(d.seed); postMessage({ day: 0, brain: pup.brain, tries: 0, shows: [] }); return; }
  const from = pup.tries, rounds = (d.until - from) / ROUND, shows = [];
  for (let k = 0; k < rounds; k++) { const s = pup.practise(); if (k === 0 || k === rounds - 1) shows.push(s); if (k % 3 === 2) postMessage({ tries: pup.tries }); }
  postMessage({ day: d.day, brain: pup.brain, tries: pup.tries, shows });
};
