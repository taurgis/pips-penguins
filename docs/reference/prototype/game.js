// Shows and plays Pip's Penguins. The rules live in rules.js and know nothing of this.
import * as THREE from 'three';
import { installToonShading } from './lib/materials.js';
import { createPip } from './pip/Pip.js';
import * as M from './models.js';
import { ice } from './scenes.js';
import { ALL, LEVELS } from './levels.js';
import { lines, moves, study, settle, swapped, mates, won, left, allowed, isPeng, isIce, BIG, BOX, HOLE, EDGE } from './rules.js';
import { sfx, toggle } from './sound.js';

installToonShading();
const $ = (id) => document.getElementById(id); const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; const cv = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: navigator.webdriver }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const camera = new THREE.PerspectiveCamera(24, 1, 1, 160); const V = new THREE.Vector3(); let G = null; let clock = 0;

const tweens = new Set(); const nothing = () => {}; const ease = (k) => k * k * (3 - 2 * k); const mix = (a, b, k) => a + (b - a) * k;
const tween = (seconds, fn, then, wait = 0) => { const t = { t: -wait, seconds, fn, then }; tweens.add(t); return t; };
const held = (seconds, fn) => { const t = tween(seconds, fn); t.idle = t.held = true; }; // only while a finger holds
const busy = () => [...tweens].some((t) => !t.idle);
const finish = () => { for (let n = 0; n < 300 && busy(); n++) for (const t of [...tweens]) if (!t.idle) { tweens.delete(t); t.fn(1); t.then?.(); } };
const say = (t) => { if ($('line').textContent !== t) $('line').textContent = t; };
const mood = (pose, seconds) => { G.fox.setPose(pose); G.mood = seconds; };

// ---- building the picture -----------------------------------------------------------------------------------------
export function open(n = 0, saved = null) {
  close(); const lv = ALL[n]; const scene = new THREE.Scene(); G = { n, lv, scene, s: saved?.s ?? { ...lv }, past: saved?.past ?? [], sel: null, at: [], sea: [], land: [], wait: false, hint: 0 };
  const W = ice(lv); G.W = W; scene.add(W.group); const [a, b, c] = W.light; scene.add(new THREE.HemisphereLight(a, b, 1.75));
  const sun = new THREE.DirectionalLight(c, 2.0); sun.position.set(-6, 14, 7); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 }); sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.03; sun.shadow.bias = -0.0006; scene.add(sun, sun.target);
  G.fox = createPip({ preset: 'high', chin: -0.42, seed: 7 + n }); G.pip = G.fox.group; scene.add(G.pip); G.fox.setCalm(calm); const size = new THREE.Box3().setFromObject(G.pip); G.pip.scale.setScalar(W.tall / (size.max.y - size.min.y)); home();
  const ring = (color, r) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 10, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color })); m.visible = false; return m; }; G.ring = ring('#ffd23e', 0.46); G.glow = Array.from({ length: 9 }, () => ring('#ff9d2e', 0.43)); W.boards[0].add(G.ring, ...G.glow);
  $('name').textContent = lv.name ?? `Level ${n + 1}`; $('sub').textContent = lv.name ? `idee ${n - LEVELS.length + 1} van ${ALL.length - LEVELS.length}` : `van ${LEVELS.length}`; $('win').hidden = true; $('show').disabled = false; $('prev').disabled = !n; $('skip').disabled = n === ALL.length - 1;
  snap(); fit(); say(lv.say); buttons(); check();
}
export function close() { if (!G) return; tweens.clear(); G.scene.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); G = null; $('win').hidden = true; }
const seat = () => G.W.seat(G.s.pip ?? G.lv.goal ?? 0);
function home() { G.pip.position.set(...seat()); G.pip.rotation.y = 0.25; }

/** Look straight at the box of points that has to be seen, between the bar and the dock. */
export function fit() {
  if (!G || !cv.clientWidth) return; const vw = cv.clientWidth; const vh = cv.clientHeight; renderer.setSize(vw, vh, false); const side = vw > vh * 1.15; const W = G.W;
  const x0 = 10; const x1 = side ? vw - $('dock').offsetWidth - 24 : vw - 10; const y0 = side ? 12 : $('bar').getBoundingClientRect().bottom + 8; const y1 = side ? vh - 10 : $('dock').getBoundingClientRect().top - 6;
  const pts = W.box.map((p) => new THREE.Vector3(...p)); const mid = new THREE.Box3().setFromPoints(pts).getCenter(new THREE.Vector3()); const a = W.pitch * Math.PI / 180; let D = 20; camera.clearViewOffset(); camera.aspect = vw / vh; let r;
  for (let n = 0; n < 8; n++) { camera.position.set(mid.x, mid.y + Math.sin(a) * D, mid.z + Math.cos(a) * D); camera.lookAt(mid); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); r = [1e9, -1e9, 1e9, -1e9]; for (const p of pts) { V.copy(p).project(camera); const x = (V.x + 1) / 2 * vw; const y = (1 - V.y) / 2 * vh; r = [Math.min(r[0], x), Math.max(r[1], x), Math.min(r[2], y), Math.max(r[3], y)]; } D *= Math.max((r[1] - r[0]) / (x1 - x0), (r[3] - r[2]) / (y1 - y0)); }
  camera.setViewOffset(vw, vh, (r[0] + r[1]) / 2 - (x0 + x1) / 2, (r[2] + r[3]) / 2 - (y0 + y1) / 2, vw, vh); camera.updateMatrixWorld(); const [p, q] = [spotPx(0), spotPx(1)]; G.u = Math.hypot(p[0] - q[0], p[1] - q[1]);
}
const px = (p) => { V.set(...p).project(camera); return [(V.x + 1) / 2 * cv.clientWidth, (1 - V.y) / 2 * cv.clientHeight]; };
/** Where a place is while its floe lies flat, in the whole picture. */
const flat = (i) => { const p = G.W.at(i); return [p[0] + G.W.boards[G.W.part(i)].position.x, p[1], p[2]]; };
const spotPx = (i) => { const p = flat(i); p[1] += 0.4; return px(p); };

/** Put everyone where the state says, at once. */
function snap() {
  for (const p of [...G.at, ...G.sea]) p?.o.parent?.remove(p.o); G.at = []; G.sea = []; G.land = []; for (const b of G.W.boards) b.rotation.set(0, 0, 0);
  G.s.c.forEach((v, i) => { if (v > 0) add(i, v); }); const still = G.s.c.filter((v) => v > 0 && v < 15).map((v) => v % 10); const all = G.lv.c.filter((v) => v > 0 && v < 15).map((v) => v % 10); for (const v of still) all.splice(all.indexOf(v), 1); for (const v of all) swim(make(v));
  home(); G.sel = null; G.hint = 0; show(); glow([]);
}
function make(v) { const o = new THREE.Group(); const g = new THREE.Group(); const m = v === BIG ? M.elephant() : v === BOX ? M.basket() : M.penguin(v % 10); g.add(m); m.rotation.x = isPeng(v) || isIce(v) ? -0.3 : v === BIG ? -0.55 : -0.12; o.add(g); o.rotation.order = 'YXZ'; o.userData.v = v; if (isIce(v)) { const c = M.cube(); c.rotation.x = -0.12; o.add(c); o.userData.cube = c; } return { o, g, v, blink: Math.random() * 5 }; }
function add(i, v) { const p = make(v); p.o.position.set(...G.W.at(i)); G.W.boards[G.W.part(i)].add(p.o); G.at[i] = p; }
const PACE = 0.7; const spotIn = (slot) => slot * G.W.PATH / G.W.SLOTS + (calm ? 0 : clock * PACE); // how far along the lane a place is now
/** Into the sea: the free place in the lane nearest to where it went in. */
function swim(p, x = 0, z = -9) {
  p.g.children[0].rotation.x = 0; G.scene.add(p.o); let far = 1e9; for (let s = 0; s < G.W.SLOTS; s++) { if (G.sea.some((q) => q.slot === s)) continue; const [a, b] = G.W.lane(spotIn(s) + 0.5); const d = Math.hypot(a - x, b - z); if (d < far) { far = d; p.slot = s; } }
  p.duck = 0; p.beat = Math.random() * 6; G.sea.push(p);
}
function show() { G.ring.visible = G.sel !== null; if (G.sel !== null) { G.W.boards[G.W.part(G.sel)].add(G.ring); const p = G.W.at(G.sel); G.ring.position.set(p[0], 0.06, p[2]); } }
function glow(list) { G.glow.forEach((m, k) => { m.visible = k < list.length; if (k < list.length) { G.W.boards[G.W.part(list[k])].add(m); const p = G.W.at(list[k]); m.position.set(p[0], 0.05, p[2]); } }); }
function buttons() { $('undo').disabled = !G.past.length || !$('win').hidden; $('undo').classList.remove('pulse'); }
const best = () => { const r = study(G.s); return r.len < 99 ? r.best : null; };
function check() { if (won(G.s) || best()) return; say(left(G.s) ? 'Zo lukt het niet meer. Zet een stap terug.' : 'De mand kwam aan de verkeerde kant uit. Zet een stap terug.'); $('undo').classList.add('pulse'); mood('oops', 1.6); }

// ---- playing -------------------------------------------------------------------------------------------------------
const lie = (p, [dx, dy], k) => { p.o.rotation.y = (dx ? dx * Math.PI / 2 : dy > 0 ? 0 : Math.PI) * Math.min(1, k * 2); p.o.rotation.x = 1.35 * k; }; // down on the belly, head first
const lean = (b, [dx, dy], k) => { b.rotation.z = -dx * 0.17 * k; b.rotation.x = dy * 0.13 * k; };
/** Two change places, k from 0 to 1: the one that was picked is lifted over the other. */
function cross(i, j, k) { const [p, q] = [G.at[i], G.at[j]]; const [A, B] = [flat(i), flat(j)]; const e = ease(k); const high = (p && q ? 1.25 : 0.28) * Math.sin(k * Math.PI) ** 0.6; const first = G.hero !== j; for (const [o, a, b, up] of [[p, A, B, !q || (p && first)], [q, B, A, !p || !first]]) { if (!o) continue; if (o.o.parent !== G.scene) G.scene.attach(o.o); o.o.position.set(mix(a[0], b[0], e), mix(a[1], b[1], e) + (up ? high : 0), mix(a[2], b[2], e)); o.o.rotation.set(0, 0, calm ? 0 : Math.sin(k * Math.PI * 3) * 0.13); } }
function seatDown(i) { const p = G.at[i]; if (!p) return; G.W.boards[G.W.part(i)].add(p.o); p.o.position.set(...G.W.at(i)); p.o.rotation.set(0, 0, 0); }
/** While the finger holds them: who would jump, and which way the floe would go. */
function peek(i, j) {
  if (G.peek && G.peek.i === i && G.peek.j === j) return; unpeek(); G.peek = { i, j }; G.hero = G.sel ?? i; G.ring.visible = false; const ok = allowed(G.s, i, j); held(0.12, (k) => cross(i, j, k * 0.62));
  if (!ok) return; const f = settle(swapped(G.s, i, j)).film[0]; glow(f.out); f.tips.forEach((t, p) => { if (left(f.s)) held(0.22, (k) => lean(G.W.boards[p], t, 0.42 * ease(k))); }); sfx.pick();
}
function unpeek() { if (!G.peek) return; const { i, j } = G.peek; G.peek = null; for (const t of [...tweens]) if (t.held) tweens.delete(t); seatDown(i); seatDown(j); glow([]); for (const b of G.W.boards) b.rotation.set(0, 0, 0); }
function go(a, b) {
  const i = Math.min(a, b); const j = Math.max(a, b); const from = G.peek ? 0.62 : 0; const m = moves(G.s).find((q) => q.i === i && q.j === j && (!q.pip || q.pip === G.s.pip)); unpeek(); G.hero = a; G.sel = null; show(); G.hint = 0;
  if (!m) { say(G.s.c[a] === G.s.c[b] ? 'Die twee zijn hetzelfde.' : 'Zo staan er geen drie dezelfde op een rij.'); sfx.no(); tween(0.4, (k) => cross(i, j, from ? from * (1 - k) : Math.sin(k * Math.PI) * 0.45), () => { seatDown(i); seatDown(j); }); return false; }
  G.past.push(G.s); G.wait = true; buttons(); sfx.swap(); const mid = swapped(G.s, i, j); G.next = m.s; tween(from ? 0.14 : 0.32, (k) => cross(i, j, mix(from, 1, k)), () => { [G.at[i], G.at[j]] = [G.at[j], G.at[i]]; seatDown(i); seatDown(j); G.s = mid; G.chain = 0; play(m.film, 0, m.s); }); return true;
}
function play(film, k, end) {
  if (k >= film.length) { G.s = end; G.wait = false; buttons(); if (won(G.s)) win(); else { if (G.chain > 1) say(`${['', '', 'Twee', 'Drie', 'Vier'][G.chain] ?? 'Veel'} rijtjes in één keer!`); check(); } return; }
  const f = film[k]; const next = () => { G.s = f.s; play(film, k + 1, end); }; if (f.went) slide(f, next); else dive(f, next);
}
function dive(f, then) {
  G.chain++; G.fox.perk(); sfx.splash(G.chain); let n = 0; let wait = f.out.length; if (G.chain > 1) mood('jump', 1); 
  for (const i of f.thaw) { const p = G.at[i]; const c = p.o.userData.cube; p.v -= 10; sfx.melt(); tween(0.5, (k) => { c.scale.setScalar(1 + k * 0.25); c.position.y = -k * 0.5; c.children[0].material = c.children[0].material.clone(); c.children[0].material.opacity = 0.55 * (1 - k); }, () => { p.o.remove(c); }, 0.25).idle = true; }
  // They push off on the side that comes up, the one at the edge first, each to a place of its own in the water. Who swims there goes under for a moment.
  const mid = f.out.map((i) => { const a = flat(i); const t = f.tips[G.W.part(i)]; const x = t[0] ? -t[0] : a[0] < -0.01 || (a[0] < 0.01 && n++ % 2) ? -1 : 1; const to = t[1] ? [0, -t[1]] : G.lv.split && Math.sign(a[0]) !== x ? [0, -1] : [x, 0]; return { i, a, to, far: to[0] ? G.W.edge[0] - a[0] * to[0] : G.W.edge[1] - a[2] * to[1] }; }).sort((p, q) => p.far - q.far);
  const last = {}; mid.forEach(({ i, a, to, far }) => {
    const side = String(to); let start = last[side] === undefined ? 0 : last[side] + 0.18; const long = 0.62 + far * 0.05; const free = (at) => G.W.shore(to).filter(([x, z]) => !G.land.some((l) => Math.abs(l.t - at) < 0.6 && Math.hypot(l.x - x, l.z - z) < 0.9)).sort((p, q) => Math.hypot(p[0] - a[0], p[1] - a[2]) - Math.hypot(q[0] - a[0], q[1] - a[2]))[0];
    let b; while (!(b = free(clock + start + long))) start += 0.1; last[side] = start; G.land.push({ x: b[0], z: b[1], t: clock + start + long });
    const p = G.at[i]; G.at[i] = null; G.scene.attach(p.o); const A = p.o.position.clone(); const B = new THREE.Vector3(b[0], G.W.water - 0.75, b[1]); const way = Math.atan2(B.x - A.x, B.z - A.z); const high = 1.45 + far * 0.2;
    tween(long, (k) => { p.o.position.lerpVectors(A, B, k); p.o.position.y = mix(A.y, B.y, k * k) + Math.sin(k * Math.PI) * high; p.o.rotation.y = way * Math.min(1, k * 4); p.o.rotation.x = -0.35 * Math.sin(Math.min(1, k * 2.4) * Math.PI) + ease(Math.max(0, k - 0.2) / 0.8) * 2.5; p.o.rotation.z = 0; }, () => { splash([B.x, G.W.water + 0.05, B.z]); swim(p, B.x, B.z); p.in = 0; tween(0.9, (q) => { p.in = q; }, null, 0.25).idle = true; if (!--wait) then(); }, start);
  });
}
function slide(f, then) {
  const any = f.tips.some(([x, y]) => x || y); const stay = left(f.s) || G.s.c.includes(BOX);
  if (stay) say(!any ? (G.s.c.includes(BIG) ? 'De zeeolifant is te zwaar. De schots blijft recht.' : G.s.pip ? 'Pip houdt de schots recht. Niemand glijdt.' : 'Ze sprongen uit het midden. Niemand glijdt.') : f.tips.length > 1 ? 'Daar gaat een schots!' : f.tips[0][0] ? `De schots kantelt naar ${f.tips[0][0] > 0 ? 'rechts' : 'links'}. Glijden maar!` : `De schots kantelt naar ${f.tips[0][1] > 0 ? 'voren' : 'achteren'}. Glijden maar!`);
  if (!any || !stay) { tween(0.4, (k) => G.W.boards.forEach((b) => { b.rotation.z = Math.sin(k * Math.PI * 3) * 0.05 * (1 - k); }), () => { G.W.boards.forEach((b) => b.rotation.set(0, 0, 0)); then(); }); return; }
  sfx.slide(); const t0 = f.tips.find(([x, y]) => x || y); G.fox.look({ x: t0[0] * 3, y: 0.4, z: t0[1] * 2 }); G.eye = 1.4; const at = [...G.at]; for (const [a] of f.went) at[a] = null; const jobs = f.went.map(([a, b, gone]) => { const p = G.at[a]; if (!gone) at[b] = p; const A = G.W.at(a); const B = G.W.at(b); return { p, A, B, gone, t: f.tips[G.W.part(a)], far: Math.hypot(A[0] - B[0], A[2] - B[2]) }; }); G.at = at; const most = Math.max(1, ...jobs.map((q) => q.far)); const long = 0.45 + most * 0.09;
  tween(0.3, (k) => G.W.boards.forEach((b, p) => lean(b, f.tips[p], ease(k))));
  tween(long, (k) => { for (const { p, A, B, t, far } of jobs) { const q = Math.min(1, k * most / far * 1.02); const e = q * q * (1.8 - 0.8 * q); p.o.position.set(mix(A[0], B[0], e), A[1] + Math.min(1, q * 4) * (p.v < 10 ? 0.24 : 0) * (1 - Math.max(0, q - 0.85) / 0.15), mix(A[2], B[2], e)); if (p.v < 10) lie(p, t, Math.min(1, q * 4) * (1 - Math.max(0, q - 0.85) / 0.15)); else p.o.rotation.z = -t[0] * Math.sin(q * Math.PI) * 0.1; } }, () => {
    let holes = 0; for (const { p, B, gone } of jobs) { p.o.position.set(...B); p.o.rotation.set(0, 0, 0); if (gone) { holes++; G.scene.attach(p.o); const a = p.o.position.clone(); tween(0.4, (k) => { p.o.position.y = a.y + Math.sin(k * Math.PI) * 0.5 - k * k * 1.6; p.o.rotation.x = k * 0.3; }, () => { splash([a.x, 0.1, a.z]); swim(p, a.x, a.z); p.in = 0; tween(0.9, (q) => { p.in = q; }, null, 0.25).idle = true; }); } } if (holes) { sfx.splash(1); say('Plons! Door het wak de zee in.'); }
    tween(0.34, (k) => G.W.boards.forEach((b, p) => { lean(b, f.tips[p], 1 - ease(k)); b.rotation.z += Math.sin(k * Math.PI * 2) * 0.02 * Math.abs(f.tips[p][0]); }), () => { G.W.boards.forEach((b) => b.rotation.set(0, 0, 0)); then(); }, holes ? 0.42 : 0); }, 0.2);
}
/** Pip walks to the other side. Free, as often as you like. */
function walk(side) { if (!G.s.pip || G.s.pip === side) return false; const a = seat(); G.s = { ...G.s, pip: side }; const b = seat(); sfx.swap(); G.sel = null; show(); say(side < 0 ? 'Nu blijft links op zijn plaats.' : 'Nu blijft rechts op zijn plaats.'); G.pip.rotation.y = side * 1.3; tween(0.55, (k) => { G.pip.position.set(mix(a[0], b[0], ease(k)), a[1] + Math.abs(Math.sin(k * Math.PI * 2)) * 0.45, a[2]); }, () => { home(); check(); }); return true; }
function win() {
  $('show').disabled = true; $('undo').disabled = true; const g = G; say(G.s.c.includes(BOX) ? 'Iedereen zwemt, en ik heb mijn vis!' : 'Iedereen zwemt!'); sfx.win(); if (G.n % 10 === 9 || G.n >= LEVELS.length) confetti(); mood('jump', 9); G.party = true;
  tween(0.01, nothing, () => { if (G !== g) return; $('win').hidden = false; $('next').textContent = G.n === LEVELS.length - 1 ? 'Naar de nieuwe ideeën' : G.n === ALL.length - 1 ? 'Naar het begin' : 'Volgende'; $('next').focus({ preventScroll: true }); }, 1.9);
}
export function undo() { if (!G?.past.length || !$('win').hidden) return; finish(); if (won(G.s)) return; unpeek(); G.s = G.past.pop(); G.wait = false; sfx.back(); snap(); say(G.lv.say); buttons(); mood('idle', 0); check(); }
export function again() { if (G) open(G.n); }
/** Pip helps in three steps: where to look, who has to move, and only then the move itself. */
export function help() {
  if (!G || !$('win').hidden || G.wait) return; finish(); unpeek(); const m = best(); if (!m) { check(); return; } const a = isPeng(G.s.c[m.i]) ? m.i : m.j; const b = a === m.i ? m.j : m.i; G.hint++; G.fox.hop(0.12); mood('point', 1.4); V.set(...flat(a)); G.fox.look(V.clone()); G.eye = 1.4;
  if (m.pip && m.pip !== G.s.pip) { say('Ik sta beter aan de andere kant. Tik mij aan!'); if (G.hint > 1) { walk(m.pip); G.hint = 0; } return; }
  const out = m.film[0].out.map((q) => (q === m.i ? m.j : q === m.j ? m.i : q)); const kind = out.map((q) => G.s.c[q]).find((v) => v > 0 && v < 9);
  if (G.hint === 1) { glow(out); say(`Kijk eens naar deze ${['', 'rode', 'gele', 'blauwe', 'groene'][kind] ?? ''} pinguïns.`); return; }
  if (G.hint === 2) { glow([]); G.sel = a; show(); say('Deze mag een plaatsje opschuiven. Zie jij waarheen?'); return; }
  G.hint = 0; glow([]); G.sel = a; show(); say('Kijk, zo.'); go(a, b);
}
function splash(at, n = 9, color = '#ffffff') { if (calm) return; const S = G.scene; const geo = new THREE.SphereGeometry(1, 8, 6); const mat = new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false }); const list = Array.from({ length: n }, (_, k) => { const m = new THREE.Mesh(geo, mat); m.scale.setScalar(0); S.add(m); return { m, a: k / n * 6.28, d: 0.35 + Math.random() * 0.4, u: 0.5 + Math.random() * 0.7, r: 0.05 + Math.random() * 0.06 }; }); tween(0.6, (k) => { mat.opacity = 0.95 * (1 - k); for (const c of list) { c.m.position.set(at[0] + Math.cos(c.a) * c.d * k, at[1] + Math.sin(k * Math.PI) * c.u, at[2] + Math.sin(c.a) * c.d * k); c.m.scale.setScalar(c.r); } }, () => list.forEach((c) => S.remove(c.m))).idle = true; }
function confetti() {
  if (calm) return; const geo = new THREE.PlaneGeometry(0.13, 0.2); const S = G.scene; const col = ['#ff6f61', '#19b8d0', '#ffc531', '#a27be8', '#5fbf4d']; const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion); const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion); const mid = new THREE.Vector3(0, 0, 4).applyQuaternion(camera.quaternion);
  const list = Array.from({ length: 90 }, (_, k) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col[k % 5], side: THREE.DoubleSide })); S.add(m); return { m, x: (Math.random() - 0.5) * 7, y: 5 + Math.random() * 5, s: Math.random() * 6 }; });
  tween(3.4, (k) => list.forEach((c) => { c.m.position.copy(mid).addScaledVector(right, c.x + Math.sin(k * 9 + c.s) * 0.3).addScaledVector(up, c.y - k * 15); c.m.rotation.set(k * 14 + c.s, k * 9, c.s); }), () => list.forEach((c) => S.remove(c.m))).idle = true;
}

// ---- fingers ---------------------------------------------------------------------------------------------------------
const near = (x, y, reach) => { let hit = null; let d = reach * G.u; G.s.c.forEach((_, i) => { const [a, b] = spotPx(i); const q = Math.hypot(x - a, y - b); if (q < d) { d = q; hit = i; } }); return hit; };
const WHY = (i) => (isIce(G.s.c[i]) ? 'Die is bevroren. Spring er vlak naast.' : G.s.c[i] === BIG ? 'Die is veel te zwaar om op te tillen.' : G.s.c[i] === BOX ? 'De mand schuift alleen mee als de schots kantelt.' : G.s.f?.[i] === EDGE ? 'Dat is een ijsblok.' : G.s.f?.[i] === HOLE ? 'Door het wak kun je alleen glijden.' : null);
let touch = null; const spot = (e) => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
cv.addEventListener('pointerdown', (e) => {
  if (!G || touch || !$('win').hidden || G.wait) return; finish(); try { cv.setPointerCapture(e.pointerId); } catch { /* a finger that is already gone */ } const [x, y] = spot(e); touch = { id: e.pointerId, x, y };
  for (const d of G.s.pip ? [-1, 1] : [0]) { const p = d ? G.W.seat(d) : seat(); const [a, c] = px([p[0], p[1] + G.W.tall * 0.45, p[2]]); if (Math.hypot(x - a, y - c) < G.u * 0.85) { touch.done = true; if (!d) help(); else walk(d === G.s.pip ? -d : d); return; } }
  const i = near(x, y, 0.62); if (i === null) { G.sel = null; show(); glow([]); return; }
  if (G.sel !== null && i !== G.sel && mates(G.s, i).includes(G.sel) && !WHY(i)) { touch.done = true; go(G.sel, i); return; }
  if (WHY(i)) { say(WHY(i)); sfx.no(); G.sel = null; show(); return; } if (!isPeng(G.s.c[i])) { G.sel = null; show(); return; }
  touch.i = i; touch.was = G.sel === i; G.sel = i; glow([]); sfx.pick(); show();
});
cv.addEventListener('pointermove', (e) => {
  if (!touch || e.pointerId !== touch.id || touch.done || touch.i === undefined || !G) return; const [x, y] = spot(e); const dx = x - touch.x; const dy = y - touch.y; if (Math.hypot(dx, dy) < Math.max(11, G.u * 0.3)) { if (touch.to !== undefined) { touch.to = undefined; unpeek(); show(); } return; }
  const o = spotPx(touch.i); let hit; let d = 0; for (const j of mates(G.s, touch.i)) { const q = spotPx(j); const l = Math.hypot(q[0] - o[0], q[1] - o[1]); const k = ((q[0] - o[0]) * dx + (q[1] - o[1]) * dy) / l; if (k > d) { d = k; hit = j; } }
  if (hit === touch.to) return; touch.to = hit; if (hit === undefined) { unpeek(); show(); } else if (WHY(hit)) { unpeek(); say(WHY(hit)); touch.to = undefined; } else peek(Math.min(touch.i, hit), Math.max(touch.i, hit));
});
const up = (e, gone) => { if (!touch || e.pointerId !== touch.id) return; const t = touch; touch = null; if (!G || t.done || t.i === undefined) return; if (gone) { unpeek(); G.sel = null; show(); return; } if (t.to !== undefined) { go(t.i, t.to); return; } if (t.was) { G.sel = null; show(); } else say('En nu het vakje ernaast.'); };
cv.addEventListener('pointerup', (e) => up(e, false)); cv.addEventListener('pointercancel', (e) => up(e, true));

// ---- every frame --------------------------------------------------------------------------------------------------------
let last = 0;
export function step(dt) {
  clock += dt; for (const t of [...tweens]) { t.t += dt; if (t.t < 0) continue; const k = Math.min(1, t.t / t.seconds); t.fn(k); if (k >= 1) { tweens.delete(t); t.then?.(); } if (!G) return; }
  if (G.mood > 0 && (G.mood -= dt) <= 0) G.fox.setPose('idle'); if (G.eye > 0 && (G.eye -= dt) <= 0) G.fox.look(null); G.fox.update(dt); G.W.tick(clock, calm);
  G.land = G.land.filter((l) => l.t > clock - 0.7);
  for (const p of G.sea) {
    const d = spotIn(p.slot); const [x, z] = G.W.lane(d); const [x0, z0] = G.W.lane(d - 0.55); const [x1, z1] = G.W.lane(d + 0.55); const a = Math.atan2(x1 - x0, z1 - z0); const beat = clock * 3.2 + p.beat; const leap = G.party && !calm ? Math.max(0, Math.sin(beat)) : 0;
    const shy = G.land.some((l) => l.t < clock + 0.7 && l.t > clock - 0.45 && Math.hypot(l.x - x, l.z - z) < 1.6); p.duck = Math.max(0, Math.min(1, p.duck + (shy ? dt : -dt) / 0.4)); const deep = ease(Math.max(p.duck, 1 - (p.in ?? 1)));
    const lie = 1.18 - (leap ? Math.cos(beat) * 0.6 : 0) + (p.duck > 0 ? 0.35 : -0.3) * Math.sin(deep * Math.PI); const half = 0.6 * Math.sin(1.18); p.o.position.set(x - Math.sin(a) * half, G.W.water + 0.02 + Math.sin(clock * 2.2 + p.beat) * 0.03 + leap * 0.75 - deep * 1.25, z - Math.cos(a) * half); p.o.rotation.set(lie, a, Math.sin(clock * 2 + p.beat) * 0.08);
  }
  if (calm || busy() || G.peek) return; G.at.forEach((p, i) => { if (!p) return; const b = (clock + p.blink) % 5; p.g.scale.y = b < 0.4 ? 1 - Math.sin(b / 0.4 * Math.PI) * 0.07 : 1; if (p.v < 10) { p.g.rotation.y = b > 2 && b < 3.4 ? Math.sin((b - 2) / 1.4 * Math.PI) * (i % 2 ? 0.5 : -0.5) : 0; p.g.rotation.z = G.sel === i ? Math.sin(clock * 9) * 0.09 : 0; } });
}
function frame(now) { requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; if (!G || document.hidden || !cv.clientWidth) return; step(dt); if (G) renderer.render(G.scene, camera); }
requestAnimationFrame(frame); export const draw = () => renderer.render(G.scene, camera); new ResizeObserver(() => { if (G) fit(); }).observe(cv);
export const sound = () => { const on = toggle(); return on; };
export const state = () => (G ? { n: G.n, s: G.wait ? G.next : G.s, past: G.past, won: won(G.wait ? G.next : G.s) } : null);
/** For the tests only. */
export const test = { G: () => G, move() { const m = best(); if (!m) return false; if (m.pip && m.pip !== G.s.pip) { walk(m.pip); finish(); } return go(m.i, m.j); }, peek, spotPx, best, finish, busy, step, camera, seatPx: (d) => { const p = G.W.seat(d); return px([p[0], p[1] + G.W.tall * 0.45, p[2]]); } };
