// The rules of Pip's Penguins: pure, no randomness, no drawing.
// A state: { w, h, c, f, four, split, pip, goal }.
//   c  who stands where: 0 nobody, 1..4 a penguin and its hat, 9 one that fits everywhere, 11..14 the same frozen, BIG a sea elephant, BOX Pip's basket
//   f  the floor (left out: all plain): 0 plain, EDGE no floe or a block of ice, HOLE a hole, SNOW a snow patch
//   four: the floe also tips to the front and the back. split: two floes, the second starts at this column. pip: -1 or 1, the side where Pip stands. goal: the side the basket must end on
export const BIG = 20; export const BOX = 21; export const ANY = 9; export const EDGE = 1; export const HOLE = 2; export const SNOW = 3;
export const isPeng = (v) => v > 0 && v < 10; export const isIce = (v) => v > 10 && v < 15;
const floor = (s, i) => (s.f ? s.f[i] : 0);
const fits = (kinds) => new Set(kinds.filter((k) => k !== ANY)).size <= 1;
export function lines(s) {
  const { w, h, c } = s; const hit = new Set(); const runs = [];
  const scan = (n, m, ix) => { for (let a = 0; a < n; a++) for (let b = 0; b + 3 <= m; b++) { let e = b; const seen = []; while (e < m && isPeng(c[ix(a, e)]) && fits([...seen, c[ix(a, e)]])) seen.push(c[ix(a, e++)]); if (e - b < 3) continue; const r = []; for (let k = b; k < e; k++) { r.push(ix(a, k)); hit.add(ix(a, k)); } runs.push(r); if (!seen.includes(ANY)) b = e - 1; } };
  scan(h, w, (a, b) => a * w + b); scan(w, h, (a, b) => b * w + a); return { hit, runs };
}
export const left = (s) => s.c.filter((v) => v > 0 && v < 15).length;
const boxSide = (s) => { const i = s.c.indexOf(BOX); return i < 0 ? 0 : Math.sign((i % s.w) - (s.w - 1) / 2); };
export const won = (s) => !left(s) && (!s.goal || boxSide(s) === s.goal);
export const parts = (s) => (s.split ? [[0, s.split], [s.split, s.w]] : [[0, s.w]]);
/** Which way every floe tips when the penguins on `hit` have jumped off (they are gone from s.c), as a seesaw does: weight times distance from the middle of the floe, in half columns. A penguin weighs 1, a sea elephant 6, the basket nothing; in the middle row or column nobody weighs on either side. The side that weighs more sinks.
 *  In balance: the side they jumped from comes up. As much across as in depth: the way that agrees with that, else across. Pip holds his side down: would it come up, the floe stays level. A floe that nobody jumped from stays level. */
export const WEIGHT = (v) => (!v || v === BOX ? 0 : v === BIG ? 6 : 1);
export function tipOf(s, hit) {
  return parts(s).map(([a, b]) => { const mx = (a + b - 1) / 2; const my = (s.h - 1) / 2; const X = (i) => Math.sign((i % s.w) - mx); const Y = (i) => (s.four ? Math.sign(Math.floor(i / s.w) - my) : 0); const on = (i) => i % s.w >= a && i % s.w < b;
    const mine = [...hit].filter(on); if (!mine.length) return [0, 0];
    let x = 0; let y = 0; for (const i of mine) { x += X(i); y += Y(i); } const jump = Math.abs(x) > Math.abs(y) ? [-Math.sign(x), 0] : Math.abs(y) > Math.abs(x) ? [0, -Math.sign(y)] : [0, 0];
    const armX = (i) => 2 * (i % s.w) - (a + b - 1); const armY = (i) => (s.four ? 2 * Math.floor(i / s.w) - (s.h - 1) : 0);
    let wx = 0; let wy = 0; s.c.forEach((v, i) => { if (on(i)) { wx += WEIGHT(v) * armX(i); wy += WEIGHT(v) * armY(i); } });
    const across = [Math.sign(wx), 0]; const deep = [0, Math.sign(wy)];
    const tip = !wx && !wy ? jump : Math.abs(wx) > Math.abs(wy) ? across : Math.abs(wy) > Math.abs(wx) ? deep : jump[1] === deep[1] ? deep : across;
    if (s.pip && tip[0] === -s.pip && (s.pip < 0 ? a === 0 : b === s.w)) return [0, 0]; return [tip[0] || 0, tip[1] || 0]; });
}
/** Everyone slides until something stops them. Over a hole a penguin dives in. A snow patch holds whoever gets there. `went`: from, to, in the hole or not. */
export function slide(s, tips) {
  const c = [...s.c]; const { w, h } = s; const went = [];
  parts(s).forEach(([a, b], p) => { const [dx, dy] = tips[p]; if (!dx && !dy) return; const along = dx ? b - a : h; const lanes = dx ? h : b - a; const ix = (l, k) => { const q = dx + dy > 0 ? along - 1 - k : k; return dx ? l * w + a + q : q * w + a + l; };
    for (let l = 0; l < lanes; l++) for (let k = 1; k < along; k++) { const i = ix(l, k); const v = c[i]; if (!v || isIce(v) || floor(s, i) === SNOW) continue; let q = k; let gone = false; while (q > 0) { const j = ix(l, q - 1); const g = floor(s, j); if (g === EDGE || c[j] || (g === HOLE && !isPeng(v))) break; q--; if (g === HOLE) { gone = true; break; } if (g === SNOW) break; } if (q === k) continue; const to = ix(l, q); c[i] = 0; if (!gone) c[to] = v; went.push([i, to, gone]); } });
  return { c, went };
}
/** Everything that follows from a board with a row on it, step by step. */
export function settle(s) {
  const film = []; for (let g = 0; g < 40; g++) { const { hit } = lines(s); if (!hit.size) break; const c = [...s.c]; const thaw = new Set(); for (const i of hit) { c[i] = 0; for (const j of [i % s.w ? i - 1 : -1, i % s.w < s.w - 1 ? i + 1 : -1, i - s.w, i + s.w]) if (isIce(s.c[j])) thaw.add(j); } for (const i of thaw) c[i] -= 10; s = { ...s, c }; const tips = s.flat ? parts(s).map(() => [0, 0]) : tipOf(s, hit); film.push({ out: [...hit], thaw: [...thaw], tips, s }); const r = slide(s, tips); s = { ...s, c: r.c }; film.push({ went: r.went, tips, s }); }
  return { s, film };
}
export const swapped = (s, i, j) => { const c = [...s.c]; [c[i], c[j]] = [c[j], c[i]]; return { ...s, c }; };
const free = (s, i) => (isPeng(s.c[i]) || s.c[i] === 0) && floor(s, i) !== EDGE && floor(s, i) !== HOLE;
export const mates = (s, i) => [i % s.w ? i - 1 : -1, i % s.w < s.w - 1 ? i + 1 : -1, i - s.w, i + s.w].filter((j) => j >= 0 && j < s.c.length);
/** A swap counts only when it makes a row of three with one of the two in it. */
export function allowed(s, i, j) { if (s.c[i] === s.c[j] || !free(s, i) || !free(s, j)) return false; return lines(swapped(s, i, j)).runs.some((r) => r.includes(i) || r.includes(j)); }
/** All moves; where Pip helps, each of them with Pip on the left and on the right. */
export function moves(s) { const out = []; for (let i = 0; i < s.c.length; i++) for (const j of mates(s, i)) if (j > i && allowed(s, i, j)) for (const pip of s.pip ? [-1, 1] : [0]) { const r = settle({ ...swapped(s, i, j), ...(pip ? { pip } : {}) }); out.push({ i, j, pip, s: r.s, film: r.film }); } return out; }
/** Looks at every way to play on. len: shortest way (99: none). see[k]: how often someone wins without a step back who picks anything that is not visibly stuck k moves later. tries: moves made by someone who just tries and steps back when Pip says so. */
export function study(s0, cap = 30000) {
  const memo = new Map(); let over = false; const key = (s) => s.c.join() + (s.pip ? 0 : ''); const mv = new Map(); const ms = (s) => { const k = key(s); let v = mv.get(k); if (!v) { v = moves(s); mv.set(k, v); } return v; };
  const deep = (s, k) => won(s) || k === 0 || ms(s).some((m) => deep(m.s, k - 1));
  const go = (s) => { const k = key(s); const seen = memo.get(k); if (seen) return seen; if (memo.size > cap) { over = true; return { len: 99, tries: 99, see: [0, 0, 0] }; }
    let r; if (won(s)) r = { len: 0, tries: 0, see: [1, 1, 1], n: 0, good: 0 }; else { const list = ms(s); let len = 99; let best = null; let sum = 0; let good = 0; const all = list.map((m) => ({ m, q: go(m.s) })); for (const { m, q } of all) { if (q.len >= 99) continue; good++; sum += q.tries; if (q.len + 1 < len) { len = q.len + 1; best = m; } }
      const see = [0, 1, 2].map((d) => { const ok = all.filter((x) => deep(x.m.s, d)); return ok.length ? ok.reduce((t, x) => t + x.q.see[d], 0) / ok.length : 0; });
      r = good ? { len, best, n: list.length, good, see, tries: 1 + (list.length - good) / (good + 1) + sum / good } : { len: 99, tries: 99, n: list.length, good: 0, see: [0, 0, 0] }; }
    memo.set(k, r); return r; };
  const r = go(s0); let dead = 0; for (const q of memo.values()) if (q.len > 98) dead++; return { ...r, over, states: memo.size, dead: dead / memo.size, go };
}
