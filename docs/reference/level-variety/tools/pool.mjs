// Candidates for every place: node pool.mjs part parts seconds [plain]
import fs from 'node:fs'; import { place } from './places.mjs'; import { board, measure, counts, fits, dice } from './gen.mjs';
const [part, parts, sec] = process.argv.slice(2).map(Number); const plain = process.argv[5] === 'plain'; const out = [];
for (let id = 11; id <= 200; id++) { if (id % parts !== part) continue; const q = place(id, plain); const r = dice(id * 7919 + 13); const T = Date.now(); let N = 0; let S = 0; const got = [];
  while (Date.now() - T < sec * 1000 && got.length < 60) { const s = board(q, r); if (!s) continue; N++; const m = measure(s); if (!m) continue; S++; if (!fits(q, m) || !counts(s, m, q.ideas)) continue; delete m.go; got.push({ id, s, m }); }
  out.push(...got); console.log(id, q.role, q.ideas.join('+') || '-', 'boards', N, 'solvable', S, 'fit', got.length); }
fs.writeFileSync(`${plain ? 'plain' : 'pool'}-${part}.json`, JSON.stringify(out));
