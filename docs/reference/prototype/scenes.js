// The ice in the sun: gives the floes, where everyone stands, where Pip stands and where they swim. Knows nothing of the rules.
import * as THREE from 'three';
import * as M from './models.js';

const put = (g, m, x, y, z = 0, s = 1) => { m.position.set(x, y, z); m.scale.multiplyScalar(s); g.add(m); return m; };
const dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const flatMat = (o) => new THREE.MeshBasicMaterial({ depthWrite: false, transparent: true, ...o });
function canvas(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
/** Water that fills the picture: near colour to far colour, and rings of light on it. */
function water(g, near, far, y) {
  const t = canvas(16, 512, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, far); q.addColorStop(0.35, far); q.addColorStop(0.75, near); q.addColorStop(1, near); x.fillStyle = q; x.fillRect(0, 0, w, h); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(70, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t })); m.position.set(0, y, 0); g.add(m);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(70, 40).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.16 })); shade.receiveShadow = true; shade.position.y = y + 0.005; g.add(shade);
}
const glint = (g, x, y, z, s) => { const sh = new THREE.Shape(); sh.moveTo(-0.6, 0); sh.quadraticCurveTo(-0.3, 0.13, 0, 0); sh.quadraticCurveTo(0.3, -0.13, 0.6, 0); sh.quadraticCurveTo(0.3, -0.05, 0, 0.07); sh.quadraticCurveTo(-0.3, 0.19, -0.6, 0); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 8).rotateX(-Math.PI / 2), flatMat({ color: '#ffffff', opacity: 0.5 })); m.position.set(x, y, z); m.scale.setScalar(s); g.add(m); return m; };

// ---- an ice floe in the sun, or two ------------------------------------------------------------------------------
const DZ = 1.2; const GAP = 0.5;
export function ice(lv) {
  const g = new THREE.Group(); const rnd = dice(21); water(g, '#2f9fd6', '#7fd3ee', -0.62); const { w, h } = lv; const D = h * DZ; const cuts = lv.split ? [[0, lv.split], [lv.split, w]] : [[0, w]]; const wide = lv.split ? GAP : 0;
  const boards = cuts.map(([a, b], p) => { const n = b - a; const o = new THREE.Group(); o.position.x = (a + b) / 2 - w / 2 + (lv.split ? (p ? GAP / 2 : -GAP / 2) : 0); g.add(o); o.add(M.floe(n + (lv.split ? 0.3 : 0.75), D + 0.75));
    if (n % 2) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.96, D).rotateX(-Math.PI / 2), flatMat({ color: '#d3eef8', opacity: 0.8 })); m.position.y = 0.011; o.add(m); } else for (let z = -D / 2 + 0.15; z < D / 2; z += 0.36) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.14, 3, 8).rotateX(Math.PI / 2).scale(1, 0.1, 1), new THREE.MeshBasicMaterial({ color: '#8fcfe8' })); m.position.set(0, 0.012, z); o.add(m); }
    if (lv.four) for (let x = -n / 2 + 0.15; x < n / 2; x += 0.36) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.14, 3, 8).rotateX(Math.PI / 2).rotateY(Math.PI / 2).scale(1, 0.1, 1), new THREE.MeshBasicMaterial({ color: '#8fcfe8' })); m.position.set(x, 0.012, 0); o.add(m); }
    return o; });
  const part = (i) => (lv.split && i % w >= lv.split ? 1 : 0); const at = (i) => { const [a, b] = cuts[part(i)]; return [(i % w) - a - (b - a - 1) / 2, 0.02, (Math.floor(i / w) - (h - 1) / 2) * DZ]; };
  for (let i = 0; i < w * h; i++) { const k = lv.f?.[i] ?? 0; const p = at(i); const o = boards[part(i)]; if (k) { put(o, [null, M.block, M.hole, M.snow][k](), p[0], k === 3 ? 0.01 : 0.02, p[2]); if (k !== 3) continue; } const m = new THREE.Mesh(new THREE.CircleGeometry(0.36, 28).rotateX(-Math.PI / 2), flatMat({ color: '#a9dcf0', opacity: 0.55 })); m.position.set(p[0], 0.013, p[2]); if (!k) o.add(m); }
  const X = (w + wide) / 2 + 0.4; const Z = D / 2 + 0.4;
  if (lv.goal) for (let y = 0; y < h; y++) { const s = new THREE.Shape(); s.moveTo(-0.07, -0.17); s.lineTo(0.13, 0); s.lineTo(-0.07, 0.17); s.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2), flatMat({ color: '#ff9d2e', opacity: 1, side: THREE.DoubleSide })); m.position.set(lv.goal * (w / 2 + 0.1), 0.02, (y - (h - 1) / 2) * DZ); m.scale.x = lv.goal; boards[0].add(m); }
  for (const [x, z, s, k] of [[-6.2, -5.6, 1.3, 1], [-2.9, -8.2, 1.7, 2], [3.6, -8.4, 1.5, 3], [7, -5, 1.4, 4], [-9.5, -2, 1.5, 5], [10, -1, 1.7, 6], [-9, 5, 1.2, 7], [9.4, 5.4, 1.1, 8]]) put(g, M.berg(s, k), x, -0.62, z);
  const small = []; for (const [x, z, s] of [[-X - 2.05, 1.4, 1.1], [X + 2.1, -1.3, 1.2], [X + 1.95, 3.4, 0.9], [-X - 1.95, -2.7, 0.8], [-0.3, -Z - 3.6, 1.2]]) { const f = M.floe(s, s * 0.75, 0.24); put(g, f, x, -0.42, z); small.push(f); }
  // Pip has a floe of its own in front. Where it matters on which side Pip stands, there is one on both sides and Pip leans on the big one.
  const seat = (d) => [d ? d * (w / 2 - 0.45) : lv.four ? 0.7 - w / 2 : 0, -0.32, Z + 1.15]; const seats = (lv.pip ? [-1, 1] : [lv.goal ?? 0]).map((d) => { const f = M.floe(lv.pip ? 1.75 : 2.1, 1.35, 0.4); const p = seat(d); put(g, f, p[0], -0.32, p[2]); return { d, f }; });
  const shine = Array.from({ length: 26 }, () => glint(g, -9 + rnd() * 18, -0.6, -8 + rnd() * 16, 0.6 + rnd() * 0.8));
  // One lane right round the floe and Pip. Everyone has a place of their own in it, so nobody swims through anybody, the ice or Pip.
  const A = X + (lv.goal || lv.pip ? 1 : 0.8); const back = -Z - 0.8; const front = Z + 2.55; const R = 1.3; const sx = 2 * (A - R); const sz = front - back - 2 * R; const q4 = R * Math.PI / 2; const PATH = 2 * sx + 2 * sz + 4 * q4;
  const lane = (d) => { let q = (((d + sx / 2) % PATH) + PATH) % PATH; const turn = (cx, cz, a) => [cx + Math.sin(a) * R, cz - Math.cos(a) * R]; // 0 is the middle at the back
    if (q < sx) return [q - sx / 2, back]; q -= sx; if (q < q4) return turn(A - R, back + R, q / R); q -= q4; if (q < sz) return [A, back + R + q]; q -= sz; if (q < q4) return turn(A - R, front - R, q / R + Math.PI / 2); q -= q4;
    if (q < sx) return [A - R - q, front]; q -= sx; if (q < q4) return turn(R - A, front - R, q / R + Math.PI); q -= q4; if (q < sz) return [-A, front - R - q]; return turn(R - A, back + R, (q - sz) / R + Math.PI * 1.5); };
  const row = (a, b) => { const n = Math.floor((b - a) / 0.98 + 0.001); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * (n ? i / n : 0.5)); };
  return { group: g, boards, part, at, seat, seats, water: -0.62, pitch: 56, tall: 1.55, light: ['#f2fbff', '#a9d4ea', '#fff6e2'], edge: [X, Z],
    box: [[-X - 0.1, 0, -Z - 1.75], [X + 0.1, 0, -Z - 1.75], [-X - 0.1, 0, Z], [X + 0.1, 0, Z], [0, -0.3, Z + 1.9]],
    PATH, SLOTS: Math.floor(PATH / 1.55), lane,
    /** Where they can plunge in on one side, far enough apart. */
    shore: ([x, z]) => (x ? row(-Z + 0.35, Z + 0.05).map((q) => [x * (X + 0.6), q]) : z < 0 ? row(-X + 0.4, X - 0.4).map((q) => [q, -Z - 0.68]) : row(0.35, X - 0.1).map((q) => [q, Z + 0.62])),
    tick(t, calm) { if (calm) return; shine.forEach((s, i) => { s.material.opacity = 0.32 + 0.26 * Math.sin(t * 1.1 + i * 1.9); s.position.x += Math.sin(t * 0.6 + i) * 0.0009; }); small.forEach((f, i) => { f.position.y = -0.42 + Math.sin(t * 0.9 + i * 2) * 0.04; f.rotation.z = Math.sin(t * 0.7 + i) * 0.03; }); } };
}
