// All pairs of ideas on random boards of 12 penguins, three hats: node pairs.mjs part parts seconds
import { lines, study } from '../../rules/rules.mjs'; import { board } from './ideas.mjs';
const I = { pip: { pip: 1 }, four: { four: 1 }, hole: { hole: 1, odd: 1 }, ice: { edge: 2 }, snow: { snow: 2 }, seal: { big: 1 }, frozen: { ice: 2 }, any: { any: 1 }, basket: { box: 1 }, floes: { w: 6, split: 3 } };
const [part, parts, sec] = process.argv.slice(2).map(Number); const K = Object.keys(I); let q = 0;
for (let a = 0; a < K.length; a++) for (let b = a; b < K.length; b++) { if (q++ % parts !== part) continue; const o = { w: 5, h: 4, k: 3, n: 12, ...I[K[a]], ...I[K[b]] }; const T = Date.now(); let N = 0; const G = [];
  try { while (Date.now() - T < sec * 1000) { const s = board(o); if (lines(s).hit.size) continue; N++; const r = study(s, 5000); if (r.over || r.len > 98) continue; r.film = null; G.push(r); } } catch (e) { console.log(K[a], K[b], 'ERR', e.message); continue; }
  const p = (f) => (G.reduce((t, r) => t + f(r), 0) / G.length * 100).toFixed(0); console.log(K[a], K[b], 'n', G.length, 'solv', (G.length / N * 100).toFixed(0), 'sees1', p((r) => r.see[1]), 'think', p((r) => (r.see[1] < .5 ? 1 : 0)), 'dead', p((r) => r.dead), 'len', (p((r) => r.len) / 100).toFixed(1)); }
