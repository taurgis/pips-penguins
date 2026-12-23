// For places where chance finds too little: change a near miss one step at a time. node climb.mjs part parts seconds [plain]
import fs from 'node:fs'; import { place } from './places.mjs'; import { board, measure, counts, off, nudge, dice } from './gen.mjs';
const [part, parts, sec] = process.argv.slice(2).map(Number); const plain = process.argv[5] === 'plain'; const name = plain ? 'plain' : 'pool';
const have = [0, 1, 2, 3].flatMap((k) => JSON.parse(fs.readFileSync(`${name}-${k}.json`))); const n = {}; for (const v of have) n[v.id] = (n[v.id] ?? 0) + 1;
const todo = Array.from({ length: 190 }, (_, i) => i + 11).filter((id) => (n[id] ?? 0) < 12).filter((_, i) => i % parts === part); const out = [];
for (const id of todo) { const q = place(id, plain); const r = dice(id * 104729 + 7); const T = Date.now(); let got = 0; let starts = 0; const seen = new Set();
  while (Date.now() - T < sec * 1000 && got < 16) { let s; let m; const T1 = Date.now(); do { s = board(q, r); m = s && measure(s); } while (!m && Date.now() - T1 < 3000); if (!m) continue; starts++; let o = off(q, m);
    for (let k = 0, miss = 0; k < 400 && miss < 90 && o > 0; k++) { const t = nudge(s, r); const w = t && measure(t); const p = off(q, w); if (p <= o) { if (p < o) miss = 0; s = t; m = w; o = p; } else miss++; }
    if (o > 0) continue; for (let k = 0; k < 40 && !counts(s, m, q.ideas, q.role); k++) { const t = nudge(s, r); const w = t && measure(t); if (off(q, w) === 0) { s = t; m = w; } } const key = s.c.join(); if (!counts(s, m, q.ideas, q.role) || seen.has(key)) continue; seen.add(key); delete m.go; out.push({ id, s, m }); got++; }
  console.log(id, q.role, q.ideas.join('+') || '-', 'starts', starts, 'fit', got); }
fs.writeFileSync(`${name}x-${part}.json`, JSON.stringify(out));
