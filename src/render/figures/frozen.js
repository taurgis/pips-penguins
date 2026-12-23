/**
 * @file The cube of ice round a frozen penguin: a clear block you look into, with solid-looking
 * rounded edges, strokes of light and a ring of frost on the floe, so that it reads in grey too. And what comes of it when it
 * melts: cracks, small pieces that drop off, and a puddle. One drawing for each, however many cubes
 * there are (docs/architecture.md section 5, "Ideas").
 *
 * It is as big as the balls of a frozen penguin in `render/swim/body.js`: 0.82 wide, 1.08 high and
 * 0.78 deep. Only the tip of a party hat sticks out of it.
 */

import {
  BoxGeometry, BufferAttribute, CircleGeometry, Color, Group, InstancedMesh, MeshBasicMaterial, Object3D,
  TetrahedronGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { paintAll } from '../engine/geo.js';

/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */

export const CUBE_SIZE = Object.freeze({ w: 0.82, h: 1.08, d: 0.78 });
const { w: W, h: H, d: D } = CUBE_SIZE;
/** The small pieces that drop off one cube. */
const SHARDS = 7;

/**
 * The clear block. Its faces let nearly everything through, its rounded edges do not: that is what
 * makes it read as a solid lump of ice and not as a box of glass. The top lets the most through, so
 * that the hat is read through it.
 */
function bodyGeometry(preset) {
  const segments = preset === 'saver' ? 2 : 4;
  const block = new RoundedBoxGeometry(W, H, D, segments, 0.16).translate(0, H / 2, 0);
  const at = block.getAttribute('position');
  const normal = block.getAttribute('normal');
  const data = new Float32Array(at.count * 4);
  const colour = new Color();
  const light = new Color('#f2fcff');
  const dark = new Color('#2f8fc4');
  for (let i = 0; i < at.count; i += 1) {
    const [nx, ny, nz] = [normal.getX(i), normal.getY(i), normal.getZ(i)];
    // 0 on a flat face, 1 half way round an edge
    const edge = Math.min(1, (1 - Math.max(Math.abs(nx), Math.abs(ny), Math.abs(nz))) / 0.24);
    const [face, seen] = /** @type {[string, number]} */ (
      ny > 0.7 ? ['#d4f1ff', 0.24] : Math.abs(nx) > 0.7 ? ['#58ade0', 0.5] : ['#8fd0f3', 0.26]);
    // edges that catch the light are pale, those in the shade deep blue
    colour.set(face).lerp(ny + nz * 0.3 - Math.abs(nx) * 0.5 > 0.25 ? light : dark, edge);
    data.set([colour.r, colour.g, colour.b, seen + (0.88 - seen) * edge], i * 4);
  }
  block.setAttribute('color', new BufferAttribute(data, 4));
  block.deleteAttribute('uv');
  return block;
}

/** A thin bar or patch of one colour. */
function bar(size, at, colour, turn = 0) {
  const geometry = new BoxGeometry(...size);
  geometry.deleteAttribute('uv');
  geometry.deleteAttribute('normal');
  if (turn) geometry.rotateZ(turn);
  return paintAll(geometry.translate(...at), colour);
}

const joined = (parts) => {
  const whole = mergeGeometries(parts, false);
  for (const part of parts) part.dispose();
  return whole;
};

const GLINT = '#ffffff';
const FROST = '#7ebce0';

/** The light on the block and the frost at its foot: what is solid on it. */
function glintGeometry() {
  const parts = [];
  // strokes of light, where they cover no face
  parts.push(bar([0.045, 0.24, 0.008], [-0.27, 0.3, D / 2 + 0.004], GLINT, -0.6));
  parts.push(bar([0.035, 0.1, 0.008], [-0.17, 0.2, D / 2 + 0.004], GLINT, -0.6));
  parts.push(bar([0.04, 0.14, 0.008], [0.28, H - 0.22, D / 2 + 0.004], GLINT, -0.6));
  parts.push(bar([0.2, 0.008, 0.04], [-0.17, H + 0.003, -D / 2 + 0.19], GLINT));
  // the ring of frost on the floe
  for (const sz of [-1, 1]) parts.push(bar([W + 0.08, 0.014, 0.07], [0, 0.026, sz * (D / 2 - 0.005)], FROST));
  for (const sx of [-1, 1]) parts.push(bar([0.07, 0.014, D - 0.08], [sx * (W / 2 - 0.005), 0.026, 0], FROST));
  return joined(parts);
}

/** White zigzags over the front and the top. */
function crackGeometry() {
  const parts = [];
  const line = (points, place) => {
    for (let i = 1; i < points.length; i += 1) {
      const [ax, ay] = points[i - 1];
      const [bx, by] = points[i];
      const long = Math.hypot(bx - ax, by - ay);
      const geometry = new BoxGeometry(long + 0.02, 0.03, 0.012);
      geometry.deleteAttribute('uv');
      geometry.deleteAttribute('normal');
      geometry.rotateZ(Math.atan2(by - ay, bx - ax)).translate((ax + bx) / 2, (ay + by) / 2, 0);
      parts.push(paintAll(place(geometry), GLINT));
    }
  };
  line([[-0.34, 0.86], [-0.14, 0.7], [-0.2, 0.52], [0.02, 0.4], [-0.04, 0.2], [0.12, 0.08]], (g) => g.translate(0, 0, D / 2 + 0.012));
  line([[0.02, 0.4], [0.2, 0.48], [0.32, 0.34]], (g) => g.translate(0, 0, D / 2 + 0.012));
  line([[-0.3, -0.24], [-0.08, -0.04], [0.04, -0.14], [0.24, 0.06], [0.3, 0.26]],
    (g) => g.rotateX(-Math.PI / 2).translate(0, H + 0.008, 0));
  return joined(parts);
}

const shardGeometry = () => {
  const geometry = new TetrahedronGeometry(0.07);
  geometry.deleteAttribute('uv');
  geometry.deleteAttribute('normal');
  return paintAll(geometry, '#cbeeff');
};

/** A flat round of water. */
function puddleGeometry() {
  const water = new CircleGeometry(1, 28).rotateX(-Math.PI / 2);
  const { r, g, b } = new Color('#4fa9da');
  const data = new Float32Array(water.getAttribute('position').count * 4);
  for (let i = 0; i < data.length; i += 4) data.set([r, g, b, 0.55], i);
  water.setAttribute('color', new BufferAttribute(data, 4));
  water.deleteAttribute('uv');
  water.deleteAttribute('normal');
  return water;
}

/** Shapes and materials, made once for the whole visit: every level that has a cube uses them. */
const shapes = new Map();
const made = (key, make) => {
  if (!shapes.has(key)) shapes.set(key, make());
  return shapes.get(key);
};
const clear = () => made('clear', () => new MeshBasicMaterial({
  vertexColors: true, transparent: true, depthWrite: false, toneMapped: false,
}));
const solid = () => made('solid', () => new MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
const parts = (/** @type {QualityPreset} */ preset) => ({
  body: made(`body ${preset}`, () => bodyGeometry(preset)),
  frame: made('frame', glintGeometry),
  cracks: made('cracks', crackGeometry),
  shards: made('shards', shardGeometry),
  puddle: made('puddle', puddleGeometry),
});

/** Make the shapes and the two shader programs ahead. @returns {(() => unknown)[]} */
export const cubeSteps = (/** @type {QualityPreset} */ preset, compile) => [
  () => { parts(preset); },
  () => {
    const sample = new Group();
    sample.add(new InstancedMesh(parts(preset).body, clear(), 1), new InstancedMesh(parts(preset).frame, solid(), 1));
    for (const step of compile(sample)) step();
    for (const mesh of /** @type {InstancedMesh[]} */ (sample.children)) mesh.dispose();
  },
];

/** A number from 0 to 1 that stays the same for the same piece. */
const chance = (/** @type {number} */ n) => {
  const v = Math.sin(n * 91.7 + 13.1) * 43758.5453;
  return v - Math.floor(v);
};

/**
 * The cubes of a level with `count` frozen penguins. Where each stands is given every frame as the
 * place and turn of its foot; `size` is 0 to 1.
 * @param {number} count @param {QualityPreset} preset
 */
export function createCubes(count, preset) {
  const shape = parts(preset);
  const object = new Group();
  object.name = 'ice cubes';
  const instanced = (geometry, material, many, name) => {
    const mesh = new InstancedMesh(geometry, material, Math.max(1, many));
    mesh.name = name;
    mesh.frustumCulled = false;
    object.add(mesh);
    return mesh;
  };
  const frames = instanced(shape.frame, solid(), count, 'cube light');
  const cracks = instanced(shape.cracks, solid(), count, 'cube cracks');
  const puddles = instanced(shape.puddle, clear(), count, 'cube puddles');
  const shards = instanced(shape.shards, solid(), count * SHARDS, 'cube pieces');
  const bodies = instanced(shape.body, clear(), count, 'cube ice');
  // after the penguins and whatever else is solid, and the puddle under the block
  puddles.renderOrder = 1;
  bodies.renderOrder = 2;

  const dummy = new Object3D();
  const piece = new Object3D();
  /** What of each cube is to be seen. */
  const seen = Array.from({ length: count }, () => ({ block: 0, crack: 0, shard: 0, puddle: 0 }));
  const HIDDEN = new Object3D();
  HIDDEN.scale.setScalar(0);
  HIDDEN.updateMatrix();

  function put(mesh, i, x, y, z, sx, sy = sx, sz = sx) {
    if (sx <= 0) {
      mesh.setMatrixAt(i, HIDDEN.matrix);
      return;
    }
    piece.position.set(x, y, z).applyQuaternion(dummy.quaternion).add(dummy.position);
    piece.quaternion.copy(dummy.quaternion);
    piece.scale.set(sx, sy, sz);
    piece.updateMatrix();
    mesh.setMatrixAt(i, piece.matrix);
  }

  return {
    object,
    /**
     * One cube as it is now.
     * @param {number} i
     * @param {import('../../contracts.js').Pose} foot
     * @param {{ block?: number, melt?: number, puddle?: number, still?: boolean }} how `block`: how
     *   big it is; `melt`: 0 whole to 1 gone, which cracks it and drops pieces; `puddle`: how wide
     *   the water is; `still`: calm motion, nothing flies about
     */
    set(i, foot, { block = 0, melt = 0, puddle = 0, still = false }) {
      const pieces = !still && melt > 0 && melt < 1;
      dummy.position.set(foot.x, foot.y, foot.z);
      dummy.rotation.set(foot.tilt?.[0] ?? 0, foot.turn, foot.tilt?.[1] ?? 0, 'YXZ');
      const left = block * (1 - melt ** 1.6);
      const wide = left > 0 ? block * (1 - 0.2 * melt) : 0;
      put(frames, i, 0, 0, 0, wide, left, wide);
      put(bodies, i, 0, 0, 0, wide, left, wide);
      put(cracks, i, 0, 0, 0, melt > 0 && left > 0 ? wide : 0, left, wide);
      put(puddles, i, 0, 0.017, 0, 0.47 * puddle, 1, 0.45 * puddle);
      for (let n = 0; n < SHARDS; n += 1) {
        const k = pieces ? melt : 1;
        const at = i * SHARDS + n;
        const angle = chance(at) * Math.PI * 2;
        const out = 0.3 + 0.12 * k + chance(at + 50) * 0.04;
        const high = (0.35 + chance(at + 99) * 0.7) * (1 - k * k);
        const size = pieces ? (1 - k ** 3) * (0.6 + chance(at + 7)) : 0;
        put(shards, at, Math.cos(angle) * out, high + 0.04, Math.sin(angle) * out, size);
      }
      Object.assign(seen[i], { block: left, crack: melt > 0 && left > 0 ? 1 : 0, shard: pieces ? 1 : 0, puddle });
    },
    /** After the last `set` of a picture. A drawing with nothing to show is not drawn. */
    done() {
      frames.visible = bodies.visible = seen.some((one) => one.block > 0);
      cracks.visible = seen.some((one) => one.crack > 0);
      shards.visible = seen.some((one) => one.shard > 0);
      puddles.visible = seen.some((one) => one.puddle > 0);
      for (const mesh of /** @type {InstancedMesh[]} */ (object.children)) mesh.instanceMatrix.needsUpdate = true;
    },
    /** For tests: how big each block is just now. */
    get sizes() { return seen.map((one) => one.block); },
    dispose() {
      for (const mesh of /** @type {InstancedMesh[]} */ (object.children)) mesh.dispose();
    },
  };
}
