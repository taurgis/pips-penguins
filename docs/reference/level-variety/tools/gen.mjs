// Random boards for a place, and everything that can be measured about one.
import { lines, study, BIG, BOX, EDGE, HOLE, SNOW, ANY } from '../../rules/rules.mjs';
export const dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const shuffle = (v, r) => { for (let i = v.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [v[i], v[j]] = [v[j], v[i]]; } return v; };
const pick = (v, r) => v[r() * v.length | 0];
export function board(q, r) {
  const has = (i) => q.ideas.includes(i); const small = q.role === 'show' || q.n <= 2; const sizes = has('floes') ? [[6, 4], [6, 4], [6, 3], [6, 5]] : small ? [[4, 3], [4, 4], [5, 3], [5, 4], [3, 5]] : [[4, 4], [5, 4], [5, 4], [4, 5], [5, 5], [5, 3], [3, 5], [6, 4], [6, 3]];
  const [w, h] = pick(sizes, r); const N = w * h; const f = Array(N).fill(0); const corners = [0, w - 1, N - w, N - 1];
  const bites = !has('floes') && r() < 0.35 ? pick([[0], [3], [0, 3], [1, 2], [0, 1], [2, 3], [0, 1, 2, 3]], r).map((c) => corners[c]) : []; if (N - bites.length < 12) return null; for (const b of bites) f[b] = EDGE;
  const spots = shuffle([...Array(N).keys()].filter((i) => !f[i]), r); let u = 0; const inner = spots.filter((i) => !corners.includes(i));
  const blocks = []; if (has('block')) for (let i = 0; i < 1 + (r() * 2 | 0); i++) { blocks.push(inner[i]); f[inner[i]] = EDGE; } const free = shuffle(spots.filter((i) => !f[i]), r);
  if (has('hole')) f[free[u++]] = HOLE; if (has('snow')) for (let i = 0; i < 1 + (r() * 2 | 0); i++) f[free[u++]] = SNOW;
  const room = N - f.filter((v) => v === EDGE || v === HOLE).length; const things = +has('elephant') + +has('basket'); const [lo, hi] = q.full; let n = 3 * Math.round((room * (lo + r() * (hi - lo)) - things) / 3); n = Math.max(6, Math.min(18, n)); const k = q.role === 'feast' ? pick([3, 4, 4], r) : n <= 6 ? 2 : pick([2, 3, 3, 3, 4], r);
  const p = Array.from({ length: n }, (_, i) => 1 + Math.floor(i / 3) % k); if (has('hole')) p.push(1 + (r() * k | 0)); if (has('rainbow')) p[0] = ANY; shuffle(p, r); if (has('frozen')) for (let i = 0, c = 1 + (r() * 2 | 0); i < p.length && c; i++) if (p[i] < 5) { p[i] += 10; c--; }
  if (has('elephant')) p.push(BIG); if (has('basket')) p.push(BOX); const at = shuffle([...Array(N).keys()].filter((i) => f[i] !== EDGE && f[i] !== HOLE), r); if (p.length > at.length) return null; const c = Array(N).fill(0); p.forEach((v, i) => { c[at[i]] = v; });
  return { w, h, c, ...(f.some(Boolean) ? { f } : {}), ...(bites.length ? { bites } : {}), ...(blocks.length ? { blocks } : {}), ...(has('four') ? { four: 1 } : {}), ...(has('floes') ? { split: 3 } : {}), ...(has('pip') ? { pip: r() < 0.5 ? -1 : 1 } : {}), ...(has('basket') ? { goal: r() < 0.5 ? -1 : 1 } : {}) };
}
const DROP = { pip: (s) => ({ ...s, pip: undefined }), four: (s) => ({ ...s, four: undefined }), floes: (s) => ({ ...s, split: undefined }), snow: (s) => ({ ...s, f: s.f.map((v) => (v === SNOW ? 0 : v)) }), block: (s) => ({ ...s, f: s.f.map((v, i) => (s.blocks.includes(i) ? 0 : v)) }), hole: (s) => ({ ...s, f: s.f.map((v) => (v === HOLE ? 0 : v)) }), frozen: (s) => ({ ...s, c: s.c.map((v) => (v > 10 && v < 15 ? v - 10 : v)) }), elephant: (s) => ({ ...s, c: s.c.map((v) => (v === BIG ? 0 : v)) }), basket: (s) => ({ ...s, goal: undefined, c: s.c.map((v) => (v === BOX ? 0 : v)) }), rainbow: (s) => { const n = {}; s.c.forEach((v) => { if (v > 0 && v < 15) n[v % 10] = (n[v % 10] ?? 0) + 1; }); const k = +Object.keys(n).find((v) => v !== '9' && n[v] % 3); return { ...s, c: s.c.map((v) => (v === ANY ? k || 1 : v)) }; } };
/** Which first swaps are good: two boards that agree here ask for the same thing. */
const good = (s, r) => (r.len > 98 ? 'none' : r.firsts.join());
export function measure(s, cap = 9000) {
  if (lines(s).hit.size) return null; const r = study(s, cap); if (r.over || r.len > 98) return null; const film = []; let t = s; const picks = []; while (r.go(t).len) { const m = r.go(t).best; film.push(m.film); picks.push([m.i, m.j, m.pip]); t = m.s; }
  const tips = film.flat().filter((f) => f.went).map((f) => f.tips.map(([x, y]) => (x > 0 ? '>' : x ? '<' : y > 0 ? 'v' : y ? '^' : '=')).join('')); const rows = film.flat().filter((f) => f.out).map((f) => { const y = new Set(f.out.map((i) => Math.floor(i / s.w))); return y.size === 1 ? 'h' : new Set(f.out.map((i) => i % s.w)).size === 1 ? 'v' : 'x'; });
  return { len: r.len, see: r.see, n: r.n, good: r.good, dead: r.dead, states: r.states, extra: r.tries - r.len, chain: Math.max(...film.map((f) => f.length / 2)), tips, rows, picks, go: r.go };
}
/** Does every idea count? Without it the level cannot be won, or its shortest way no longer works. */
export function counts(s, m, ideas, role = 'think') {
  return ideas.every((i) => { if (i === 'rainbow' && ['show', 'use', 'twist', 'breather', 'feast'].includes(role)) return true; const o = DROP[i](s); if (lines(o).hit.size) return true; const r = measure(o); if (!r) return true; return r.len !== m.len || r.good !== m.good || r.n !== m.n || JSON.stringify(r.picks) !== JSON.stringify(m.picks) || r.tips.join() !== m.tips.join(); });
}
export const fits = (q, m) => { const inn = (v, [a, b]) => v >= a - 1e-6 && v <= b + 1e-6; return m && inn(m.len, q.len) && inn(m.see[1], q.see1) && (!q.see2 || inn(m.see[2], q.see2)) && m.dead <= q.dead && m.chain >= (q.chain ?? 1) && (!q.clean || m.good === m.n) && (!q.wrong || m.good < m.n); };

/** How far a board is from what its place asks. 0: it fits. */
export function off(q, m) { if (!m) return 99; const d = (v, [a, b], k) => (v < a ? (a - v) * k : v > b ? (v - b) * k : 0); return d(m.len, q.len, 0.5) + d(m.see[1], q.see1, 2) + (q.see2 ? d(m.see[2], q.see2, 2) : 0) + Math.max(0, m.dead - q.dead) * 2 + Math.max(0, (q.chain ?? 1) - m.chain) * 0.5 + (q.clean ? (1 - m.good / m.n) : 0) + (q.wrong && m.good === m.n ? 0.4 : 0); }
/** One small change: two places change what stands on them, or a thing on the floor moves. */
export function nudge(s, r) { const c = [...s.c]; const ok = [...c.keys()].filter((i) => ![1, 2].includes(s.f?.[i])); const i = pick(ok, r); const j = pick(ok, r); if (c[i] === c[j]) return null; [c[i], c[j]] = [c[j], c[i]]; return { ...s, c }; }
