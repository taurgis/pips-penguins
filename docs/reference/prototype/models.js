// Soft-toy models for the game, made with the modelling kit of Pip's Pocket Forts. Boards stand upright: x right, y up, z to you.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { blob, tube } from './lib/animal-geo.js';
import { buildSpeciesModel } from './lib/animal-models.js';
import { RIG_SPECS } from './lib/animal-rig-data.js';
import { createOutlineMaterial } from './lib/materials.js';

export const INK = '#173f45';
const skin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
const ink = createOutlineMaterial({ thickness: 0.028 });
const inkThin = createOutlineMaterial({ thickness: 0.014 });
const C = (h) => new THREE.Color(h);
export const dark = (h, k = 0.72) => `#${C(h).multiplyScalar(k).getHexString()}`;
export const light = (h, k = 0.3) => `#${C(h).lerp(C('#ffffff'), k).getHexString()}`;
export const soft = (h) => ({ dark: dark(h, 0.76), light: light(h, 0.14) });
export function paintFlat(g, color) {
  const c = C(color); const n = g.attributes.position.count; const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
export function mesh(geos, { line = ink, cast = true } = {}) {
  const flat = geos.map((g) => { const c = g.index ? g.toNonIndexed() : g; c.deleteAttribute('uv'); return c; });
  const m = new THREE.Mesh(mergeGeometries(flat, false), skin); m.castShadow = cast; m.receiveShadow = true;
  if (line) m.add(new THREE.Mesh(m.geometry, line)); return m;
}
export const thin = { line: inkThin };
export const B = (c, r, color, extra = {}) => blob({ c, r, seg: [18, 13], ...extra }, typeof color === 'string' ? soft(color) : color);
export const ball = (c, r, color, extra = {}) => blob({ c, r, seg: [12, 9], ...extra }, color);
export const box = (w, h, d, r, color, at = [0, 0, 0]) => paintFlat(new RoundedBoxGeometry(w, h, d, 3, r).translate(...at), color);
export const cyl = (r1, r2, h, color, at = [0, 0, 0], n = 28) => paintFlat(new THREE.CylinderGeometry(r1, r2, h, n).translate(...at), color);
/** A coin that looks at you. */
export const coin = (r, h, color, at = [0, 0, 0], n = 32) => paintFlat(new THREE.CylinderGeometry(r, r, h, n).rotateX(Math.PI / 2).translate(...at), color);
export const both = (fn) => [fn(1), fn(-1)].flat();
const flat = (shape, color, z = 0, k = 1) => paintFlat(new THREE.ShapeGeometry(shape, 24).scale(k, k, 1).translate(0, 0, z), color);
export const thick = (shape, depth, color, { z = 0, bevel = 0.04, seg = 14 } = {}) => paintFlat(new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: seg }).translate(0, 0, z + bevel), color);
/** Eyes that look at you, with a shine. */
export const eyes = (x, y, z, r, gap = 0) => both((s) => [
  ball([x * s, y, z], [r, r * 1.12, r * 0.55], '#ffffff'), ball([(x - gap) * s, y - r * 0.06, z + r * 0.34], [r * 0.64, r * 0.76, r * 0.36], INK), ball([(x - gap) * s + r * 0.24, y + r * 0.34, z + r * 0.64], [r * 0.24, r * 0.24, r * 0.14], '#ffffff'),
]);

// ---- animals from Pocket Forts, seen from the front ---------------------------------------------
const FUR = {
  fox: { fur: '#ec7c32', furDark: '#b34f16', cream: '#fff6de', blush: '#ffbfb0', detail: '#7fc468' },
  rabbit: { fur: '#d9d0ea', furDark: '#9c8ec0', cream: '#fff8e8', blush: '#ffaec2', detail: '#ff8a3d' },
  squirrel: { fur: '#c9743c', furDark: '#8c4620', cream: '#ffe9cc', blush: '#ffb9a0', detail: '#8a5a2b' },
  owl: { fur: '#a98a6d', furDark: '#745840', cream: '#fff0d6', blush: '#ffc9a8', detail: '#ffb52e' },
};
/** Stands on y = 0 and is `tall` units high. */
export function animal(species, accent, tall, { hat = false } = {}) {
  const spec = RIG_SPECS[species];
  const built = buildSpeciesModel(species, spec, new Map(spec.parts.map((p, i) => [p.name, i])), FUR[species], 'high');
  const join = (entries) => mergeGeometries(entries.flatMap((e) => e.geos).map((g) => { const c = g.index ? g.toNonIndexed() : g.clone(); c.deleteAttribute('uv'); return c; }), false);
  const g = new THREE.Group(); const body = new THREE.Mesh(join(built.body), skin);
  const wear = (hat || species !== 'fox' ? built.accent : built.accent.map((e) => ({ ...e, geos: e.geos.slice(0, -2) }))).filter((e) => e.geos.length);
  const extra = wear.length ? [new THREE.Mesh(paintFlat(join(wear), accent), skin)] : [];
  for (const m of [body, ...extra]) { m.castShadow = true; m.add(new THREE.Mesh(m.geometry, inkThin)); g.add(m); }
  const b = new THREE.Box3().setFromObject(g); const k = tall / (b.max.y - b.min.y); g.scale.setScalar(k); g.position.y = -b.min.y * k;
  const o = new THREE.Group(); o.add(g); return o;
}

// ---- things around ------------------------------------------------------------------------------------
export function daisy(color = '#ffffff', tall = 0.4) {
  const petals = Array.from({ length: 8 }, (_, k) => blob({ c: [Math.cos(k * 0.785) * 0.14, tall + Math.sin(k * 0.785) * 0.14, 0], r: [0.1, 0.055, 0.03], seg: [8, 5], rot: [0, 0, k * 0.785] }, color));
  return mesh([...petals, ball([0, tall, 0.03], [0.085, 0.085, 0.045], '#ffc53d'), cyl(0.022, 0.026, tall, '#4d9a3f', [0, tall / 2, -0.02], 7), ball([0.09, tall * 0.4, 0], [0.1, 0.035, 0.03], '#5fb14b', { rot: [0, 0, 0.5] })], { ...thin, cast: false });
}
export function bush(r, color = '#5db554', dots = null) {
  return mesh([B([0, r * 0.75, 0], [r * 0.9, r * 0.82, r * 0.6], color), B([-r * 0.7, r * 0.45, r * 0.15], [r * 0.6, r * 0.52, r * 0.5], color), B([r * 0.7, r * 0.42, r * 0.1], [r * 0.62, r * 0.5, r * 0.5], color), ...(dots ? [[0.2, 1.1, 0.5], [-0.45, 0.85, 0.5], [0.65, 0.6, 0.55], [-0.85, 0.5, 0.6], [0.05, 0.6, 0.62]].map(([x, y, z]) => ball([x * r, y * r, z * r], [0.09, 0.09, 0.06], dots)) : [])]);
}
/** A rounded branch between two points. */
export function limbTo(a, b, r0, r1, color) { return tube({ path: [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.1, (a[2] + b[2]) / 2], b], steps: 8, ring: 12, radius: (t) => r0 + (r1 - r0) * t, color: (t, th, o) => o.set(color) }); }

// ---- penguins: hat, colour and scarf belong together --------------------------------------------------------
export const PENG = ['', '#ff4f62', '#ffc62e', '#2a9be6', '#3fae5c', '', '', '', '', '#ffffff'];
const BOW = ['#ff4f62', '#ff9d2e', '#ffd23e', '#4fbf6a', '#2a9be6', '#9a6cf0'];
export function penguin(c) {
  const col = PENG[c]; const g = new THREE.Group(); const coat = '#3b4a6b'; const list = [
    blob({ c: [0, 0.4, 0], r: [0.31, 0.42, 0.28], seg: [22, 16], shape: (v, u) => { if (u.y < 0) { v.x *= 1 + 0.12 * -u.y; v.z *= 1 + 0.1 * -u.y; } } }, soft(coat)),
    B([0, 0.33, 0.085], [0.23, 0.3, 0.22], '#ffffff'), ...both((s) => ball([0.095 * s, 0.6, 0.19], [0.105, 0.115, 0.07], '#ffffff')),
    ...eyes(0.095, 0.62, 0.225, 0.062, 0.012), ball([0, 0.53, 0.29], [0.075, 0.045, 0.085], '#ff9d2e'), ...both((s) => ball([0.18 * s, 0.52, 0.215], [0.045, 0.028, 0.025], '#ffa7a0')),
    ...both((s) => [B([0.33 * s, 0.34, 0.02], [0.07, 0.22, 0.12], coat, { rot: [0, 0, 0.35 * s] }), ball([0.13 * s, 0.03, 0.13], [0.11, 0.045, 0.14], '#ff9d2e')]),
    paintFlat(new THREE.TorusGeometry(0.255, 0.06, 8, 26).rotateX(Math.PI / 2).translate(0, 0.44, 0.02), col), ball([0.15, 0.33, 0.27], [0.065, 0.13, 0.04], col, { rot: [0, 0, 0.15] }),
  ];
  if (c === 1) list.push(blob({ c: [0, 0.76, -0.02], r: [0.25, 0.2, 0.24], seg: [18, 12] }, soft(col)), paintFlat(new THREE.TorusGeometry(0.235, 0.06, 8, 26).rotateX(Math.PI / 2 - 0.12).translate(0, 0.74, -0.01), '#ffffff'), B([0, 1.0, -0.03], [0.115, 0.115, 0.115], '#ffffff'));
  if (c === 2) list.push(paintFlat(new THREE.ConeGeometry(0.19, 0.44, 20).translate(0, 0.99, -0.02), col), ball([0, 1.22, -0.02], [0.065, 0.065, 0.065], '#ff7fa8'), ...[0, 1, 2].map((k) => ball([Math.sin(k * 2 - 1.4) * 0.12, 0.93 + k * 0.07, Math.cos(k * 2 - 1.4) * 0.12], [0.035, 0.035, 0.03], '#ffffff')));
  if (c === 3) list.push(...both((s) => [B([0.3 * s, 0.63, -0.01], [0.105, 0.15, 0.15], col), ball([0.385 * s, 0.63, -0.01], [0.035, 0.08, 0.08], light(col, 0.6))]), paintFlat(new THREE.TorusGeometry(0.3, 0.04, 8, 24, Math.PI).translate(0, 0.64, -0.01), '#ffffff'));
  if (c === 4) list.push(cyl(0.3, 0.3, 0.045, col, [0, 0.79, -0.01], 26), cyl(0.185, 0.2, 0.3, col, [0, 0.95, -0.02], 24), cyl(0.206, 0.206, 0.07, '#ffffff', [0, 0.85, -0.02], 24)); // a high hat
  if (c === 9) list.push(...BOW.map((q, k) => blob({ c: [Math.sin(k / 6 * 6.283) * 0.13, 0.78, Math.cos(k / 6 * 6.283) * 0.13 - 0.01], r: [0.115, 0.12, 0.115], seg: [10, 8] }, q)), B([0, 0.94, -0.01], [0.1, 0.1, 0.1], '#ffffff'), ...BOW.map((q, k) => ball([Math.sin(k / 6 * 6.283 + 0.5) * 0.27, 0.44, Math.cos(k / 6 * 6.283 + 0.5) * 0.27 + 0.02], [0.085, 0.07, 0.085], q)));
  g.add(mesh(list, thin)); return g;
}
/** A slab of ice with a wavy edge. */
export function floe(w, d, h = 0.5) {
  const s = new THREE.Shape(); const pts = []; const n = 64; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; const c = Math.cos(a); const q = Math.sin(a); const e = 0.3; const k = 1 + 0.02 * Math.sin(a * 5 + 1) + 0.014 * Math.sin(a * 9); pts.push(new THREE.Vector2(Math.sign(c) * Math.abs(c) ** e * w / 2 * k, Math.sign(q) * Math.abs(q) ** e * d / 2 * k)); } s.setFromPoints(pts);
  const g = new THREE.Group(); const lay = (sh, depth, col, y, k) => { const m = mesh([thick(sh, depth, col, { bevel: 0.08 }).scale(k, k, 1).rotateX(-Math.PI / 2).translate(0, y, 0)], { line: k === 1 ? ink : null }); g.add(m); };
  lay(s, h, '#bfe6f5', -h, 1); lay(s, 0.12, '#f4fcff', -0.11, 0.975); return g;
}
export function berg(k, seed = 1) { const r = (n) => 0.75 + 0.35 * Math.sin(seed * 7 + n * 3); return mesh([paintFlat(new THREE.ConeGeometry(0.9 * k, 1.9 * k * r(1), 6).translate(0, 0.8 * k, 0), '#e6f7fd'), paintFlat(new THREE.ConeGeometry(0.7 * k, 1.2 * k * r(2), 5).translate(0.75 * k, 0.4 * k, 0.2 * k), '#cdebf7'), paintFlat(new THREE.ConeGeometry(0.6 * k, 1 * k * r(3), 5).translate(-0.7 * k, 0.32 * k, 0.25 * k), '#d8f1fa')]); }


const clear = new THREE.MeshBasicMaterial({ color: '#a6e3fb', transparent: true, opacity: 0.6, depthWrite: false });
/** The block of ice around a frozen penguin. */
export function cube() { const g = new THREE.Group(); const m = new THREE.Mesh(new RoundedBoxGeometry(0.84, 1.02, 0.78, 3, 0.12).translate(0, 0.5, 0), clear); g.add(m, mesh([...[-1, 1].flatMap((x) => [box(0.035, 1.02, 0.035, 0.015, '#5fb9dd', [0.4 * x, 0.5, 0.37]), box(0.84, 0.035, 0.035, 0.015, '#5fb9dd', [0, 0.5 + 0.5 * x, 0.37])]), box(0.05, 0.4, 0.02, 0.01, '#ffffff', [-0.27, 0.66, 0.4]), box(0.05, 0.14, 0.02, 0.01, '#ffffff', [-0.17, 0.78, 0.4])], { line: null, cast: false })); return g; }
/** A block that stays: nobody stands here. */
export function block() { return mesh([box(0.82, 0.62, 0.86, 0.12, '#9bdcf5', [0, 0.28, 0]), box(0.66, 0.16, 0.7, 0.07, '#f4fcff', [0.02, 0.6, 0]), box(0.3, 0.26, 0.32, 0.07, '#c9eefb', [-0.14, 0.76, -0.06])], thin); }
export function snow() { return mesh([paintFlat(new THREE.CylinderGeometry(0.5, 0.53, 0.05, 30).scale(1, 1, 1.05), '#8fcbe6'), ...[[0, 0, 0.4, 0.13], [0.2, 0.16, 0.24, 0.12], [-0.22, 0.14, 0.25, 0.11], [-0.12, -0.24, 0.26, 0.12], [0.2, -0.2, 0.24, 0.11]].map(([x, z, r, h]) => ball([x, 0.02, z], [r, h, r], '#ffffff'))], { ...thin, cast: false }); }
export function hole() { const g = new THREE.Group(); const disc = (r, c, y) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: c })); m.position.y = y; g.add(m); }; disc(0.5, '#7fc6e2', 0.016); disc(0.42, '#15608f', 0.02); disc(0.3, '#1e7bb0', 0.024); g.add(mesh([paintFlat(new THREE.TorusGeometry(0.46, 0.045, 8, 36).rotateX(Math.PI / 2).translate(0, 0.02, 0), '#ffffff')], { line: null, cast: false })); return g; }
/** A sea elephant: a fat sack with a big nose. */
export function elephant() { const c = '#a98f86'; const l = '#cdb6aa'; return mesh([B([0, 0.36, -0.06], [0.46, 0.38, 0.5], c), B([0, 0.6, 0.12], [0.35, 0.34, 0.32], c), B([0, 0.42, 0.24], [0.3, 0.2, 0.24], l), ...eyes(0.15, 0.74, 0.35, 0.065, 0.01), B([0, 0.6, 0.44], [0.15, 0.13, 0.13], c), B([0, 0.47, 0.52], [0.12, 0.13, 0.1], dark(c, 0.92)), ball([0.05, 0.41, 0.605], [0.03, 0.025, 0.02], INK), ball([-0.05, 0.41, 0.605], [0.03, 0.025, 0.02], INK), ...both((s) => [B([0.42 * s, 0.13, 0.22], [0.2, 0.07, 0.15], dark(c, 0.88), { rot: [0, -0.5 * s, 0.1 * s] }), ball([0.2 * s, 0.56, 0.4], [0.055, 0.035, 0.03], '#f3a79b'), B([0.14 * s, 0.1, -0.5], [0.13, 0.06, 0.16], dark(c, 0.88), { rot: [0, -0.4 * s, 0] })])], thin); }
/** Pip's basket with fish. */
export function basket() { const w = '#d59a4e'; return mesh([cyl(0.34, 0.27, 0.36, w, [0, 0.2, 0], 22), ...[0.1, 0.22, 0.34].map((y, k) => paintFlat(new THREE.TorusGeometry(0.285 + k * 0.025, 0.035, 7, 26).rotateX(Math.PI / 2).translate(0, y, 0), k % 2 ? '#b97a33' : '#e8b468')), paintFlat(new THREE.TorusGeometry(0.31, 0.035, 8, 24, Math.PI).translate(0, 0.38, 0), '#b97a33'), ...[[-0.12, 0.05, '#5bb7e8', 0.5], [0.1, 0.1, '#ff8f6b', -0.35], [0.02, -0.12, '#7fd08a', 0.1]].flatMap(([x, z, q, r]) => [ball([x, 0.46, z], [0.085, 0.17, 0.06], q, { rot: [0, 0, r] }), ball([x - r * 0.25, 0.63, z], [0.09, 0.05, 0.03], q)])], thin); }
