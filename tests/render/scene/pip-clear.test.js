/**
 * @file Pip covers no penguin: where he sits and where he leans on the floe, on a tablet and on a
 * phone, for every floe of every level. His drawing and the penguins' are laid on the screen as the
 * camera sees them, pixel by pixel. He is always in front, so what both take, he covers.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PerspectiveCamera, Vector3 } from 'three';
import { LEVELS } from '../../../src/levels/index.js';
import { createPenguins } from '../../../src/render/figures/index.js';
import { createPip } from '../../../src/render/pip/Pip.js';
import { createFit } from '../../../src/render/scene/fit.js';
import { CHIN, SIZE } from '../../../src/render/scene/host.js';
import { HOLD_TURN, holdingSpot, stageOf } from '../../../src/render/swim/stage.js';
import { spotAt } from '../../../src/shared/floe.js';

const SCREENS = [
  { name: '1024x768', width: 1024, height: 768, insets: { top: 26, bottom: 4, left: 188, right: 188 } },
  { name: '768x1024', width: 768, height: 1024, insets: { top: 92, bottom: 112, left: 0, right: 0 } },
  { name: '375x667', width: 375, height: 667, insets: { top: 134, bottom: 96, left: 0, right: 0 } },
];

/** The triangles of what is seen of `object`, as its bones hold it now. */
function trianglesOf(object) {
  object.updateMatrixWorld(true);
  const found = [];
  object.traverse((/** @type {any} */ mesh) => {
    if (!mesh.isMesh || mesh.userData.ink) return;
    for (let o = mesh; o; o = o.parent) if (!o.visible) return;
    const at = mesh.geometry.attributes.position;
    const points = Array.from({ length: at.count }, (_, i) => {
      const point = new Vector3().fromBufferAttribute(at, i);
      if (mesh.isSkinnedMesh) mesh.applyBoneTransform(i, point);
      return point.applyMatrix4(mesh.matrixWorld);
    });
    const index = mesh.geometry.index?.array ?? points.map((_, i) => i);
    for (let i = 0; i < index.length; i += 3) found.push([points[index[i]], points[index[i + 1]], points[index[i + 2]]]);
  });
  return found;
}

/** Calls `plot` for every pixel whose middle lies in one of the triangles, moved by (dx, dz). */
function pixels(triangles, fit, [dx, dz], plot) {
  for (const triangle of triangles) {
    const [a, b, c] = triangle.map((p) => fit.toScreen(p.x + dx, p.y, p.z + dz));
    const area = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
    if (Math.abs(area) < 1e-9) continue;
    for (let y = Math.floor(Math.min(a.y, b.y, c.y)); y <= Math.max(a.y, b.y, c.y); y += 1) {
      for (let x = Math.floor(Math.min(a.x, b.x, c.x)); x <= Math.max(a.x, b.x, c.x); x += 1) {
        const u = ((b.x - x - 0.5) * (c.y - y - 0.5) - (b.y - y - 0.5) * (c.x - x - 0.5)) / area;
        const v = ((c.x - x - 0.5) * (a.y - y - 0.5) - (c.y - y - 0.5) * (a.x - x - 0.5)) / area;
        if (u >= 0 && v >= 0 && u + v <= 1) plot(y * 10_000 + x);
      }
    }
  }
}

/** One penguin of each hat, standing on [0, 0, 0]. */
function penguinsOfEveryHat() {
  const hats = /** @type {const} */ (['bobble', 'party', 'muffs', 'top', 'rainbow']);
  return hats.map((hat) => {
    const drawn = createPenguins([{ kind: 'penguin', hat }], { preset: 'balanced' });
    drawn.set(0, { x: 0, y: 0, z: 0, turn: 0, how: 'stand', k: 0 });
    drawn.update(0, true);
    return { hat, triangles: trianglesOf(drawn.object) };
  });
}

/** Everywhere that Pip stays in a level, and how he sits there. */
function placesOf(level, plan) {
  if (!level.pip) return [{ name: 'sitting', at: plan.seats.middle, turn: 0, pose: null }];
  return ['left', 'right'].flatMap((side) => [
    { name: `leaning, ${side}`, at: holdingSpot(plan, side), turn: side === 'left' ? HOLD_TURN : -HOLD_TURN, pose: 'lean' },
    { name: `sitting up, ${side}`, at: holdingSpot(plan, side), turn: 0, pose: null },
  ]);
}

test('Pip covers no penguin, in no level, on a tablet and on a phone', () => {
  const pip = createPip({ preset: 'balanced', chin: CHIN });
  pip.group.scale.setScalar(SIZE);
  pip.setCalm(true);
  const sitting = new Map([null, 'lean'].map((pose) => {
    pip.setPose(/** @type {any} */ (pose));
    for (let i = 0; i < 90; i += 1) pip.update(1 / 30);
    pip.group.position.set(0, 0, 0);
    pip.group.rotation.set(0, 0, 0);
    return [pose, trianglesOf(pip.group)];
  }));
  const penguins = penguinsOfEveryHat();
  const camera = new PerspectiveCamera(22, 1, 1, 200);

  for (const screen of SCREENS) {
    const canvas = { getBoundingClientRect: () => ({ left: 0, top: 0 }) };
    const fit = createFit(/** @type {any} */ ({ camera, canvas, ...screen }));
    fit.setInsets(screen.insets);
    const seen = new Set();
    for (const level of LEVELS) {
      const { plan } = stageOf(level, fit.near);
      // levels with a floe of the same size and Pip in the same places are one picture
      const [wide, deep] = [level.rows[0].length, level.rows.length];
      const key = JSON.stringify([wide, deep, plan.floes, plan.seats, Boolean(level.pip)]);
      if (seen.has(key)) continue;
      seen.add(key);
      fit.frame(plan);
      for (const { name, at, turn, pose } of placesOf(level, plan)) {
        const covered = new Set();
        const turned = sitting.get(pose).map((triangle) => triangle.map((p) => p.clone().applyAxisAngle(new Vector3(0, 1, 0), turn)));
        pixels(turned, fit, at, (pixel) => covered.add(pixel));
        // only the two front rows are near him
        for (let spot = wide * Math.max(0, deep - 2); spot < wide * deep; spot += 1) {
          for (const { hat, triangles } of penguins) {
            let hidden = 0;
            pixels(triangles, fit, spotAt(level, spot), (pixel) => { if (covered.has(pixel)) hidden += 1; });
            assert.equal(hidden, 0, `level ${level.id} on ${screen.name}: Pip ${name} covers the ${hat} penguin on spot ${spot}`);
          }
        }
      }
    }
  }
});
