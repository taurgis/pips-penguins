/** The signs round the figures: what is shown, what it costs and when it moves. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Euler, Matrix4, Vector3 } from 'three';
import { createMarks, createPenguins } from '../../../src/render/figures/index.js';
import { crewOf, HATS, meshesOf, stand } from './drawn.js';

const all = {
  rings: Array.from({ length: 9 }, (_, i) => ({ x: i % 3, z: Math.floor(i / 3), kind: /** @type {const} */ (['jump', 'pick', 'help'][i % 3]) })),
  arrow: { x: 1, z: 1 },
  hand: { from: /** @type {[number, number]} */ ([0, 1]), to: /** @type {[number, number]} */ ([0, 0]) },
};

const shown = (marks) => meshesOf(marks).filter((mesh) => mesh.visible && !mesh.userData.ink);
const part = (marks, name) => meshesOf(marks).find((mesh) => mesh.name === name);

test('set shows exactly what it is given, show only the rings', () => {
  const marks = createMarks({ preset: 'high' });
  marks.set({});
  assert.equal(shown(marks).length, 0);
  marks.set(all);
  assert.deepEqual(shown(marks).map((mesh) => mesh.name).sort(), ['mark arrow', 'mark hand', 'mark rings']);
  marks.set({ rings: [{ x: 0, z: 0 }] });
  assert.equal(part(marks, 'mark rings').count, 1);
  assert.equal(part(marks, 'mark arrow').visible, false);
  assert.equal(part(marks, 'mark hand').visible, false);
  marks.set(all);
  marks.show([[0, 0], [1, 0]]);
  assert.equal(part(marks, 'mark rings').count, 2);
  assert.equal(part(marks, 'mark arrow').visible, true);
  marks.dispose();
});

test('all signs at once stay in their share of a frame', (t) => {
  const marks = createMarks({ preset: 'high' });
  marks.set(all);
  let calls = 0;
  let triangles = 0;
  for (const mesh of meshesOf(marks)) {
    const { index, attributes } = mesh.geometry;
    calls += 1;
    triangles += ((index ?? attributes.position).count / 3) * (mesh.isInstancedMesh ? mesh.count : 1);
  }
  t.diagnostic(`${calls} calls, ${triangles} triangles`);
  // "Rings, hand, splashes, bubbles" share 8 calls and 6,000 triangles; the water needs some too.
  assert.ok(calls <= 5, `${calls} calls`);
  assert.ok(triangles <= 4000, `${triangles} triangles`);
  marks.dispose();
});

test('the arrow hangs above the highest hat', () => {
  const marks = createMarks();
  marks.set({ arrow: { x: 0, z: 0 } });
  const arrow = part(marks, 'mark arrow');
  marks.object.updateMatrixWorld(true);
  const lowest = new Box3().setFromObject(arrow).min.y;

  const penguins = createPenguins(crewOf(HATS), { preset: 'high' });
  HATS.forEach((_, i) => penguins.set(i, stand()));
  penguins.object.updateMatrixWorld(true);
  const [mesh] = meshesOf(penguins);
  const v = new Vector3();
  let highest = 0;
  for (let i = 0; i < mesh.geometry.attributes.position.count; i += 1) highest = Math.max(highest, mesh.getVertexPosition(i, v).y);
  assert.ok(lowest > highest, `tip at ${lowest.toFixed(2)}, hats to ${highest.toFixed(2)}`);
});

test('in calm motion every sign stands still', () => {
  const marks = createMarks();
  const where = () => {
    marks.object.updateMatrixWorld(true);
    const matrix = new Matrix4();
    part(marks, 'mark rings').getMatrixAt(1, matrix);
    return [matrix.elements, part(marks, 'mark arrow').matrixWorld.elements, part(marks, 'mark hand').matrixWorld.elements]
      .map((list) => list.map((n) => n.toFixed(4)).join()).join(' ');
  };
  marks.set(all);
  marks.update(0.3, false);
  assert.equal(marks.moving, true);
  const before = where();
  marks.update(0.3, false);
  assert.notEqual(where(), before);
  marks.update(0.3, true);
  const still = where();
  marks.update(0.7, true);
  assert.equal(where(), still);
  assert.equal(marks.moving, false);
});

test('a ring lies on ice that leans, and does not sink into it', () => {
  const marks = createMarks();
  const lean = { x: 0.1, z: -0.12 };
  marks.set({ rings: [{ x: 0, z: 0, lean }] });
  const mesh = part(marks, 'mark rings');
  const matrix = new Matrix4();
  mesh.getMatrixAt(0, matrix);
  // up out of the ice of that floe
  const ice = new Matrix4().makeRotationFromEuler(new Euler(lean.x, 0, lean.z)).invert();
  const v = new Vector3();
  for (let i = 0; i < mesh.geometry.attributes.position.count; i += 1) {
    v.fromBufferAttribute(mesh.geometry.attributes.position, i).applyMatrix4(matrix).applyMatrix4(ice);
    assert.ok(v.y > 0.005, `a corner lies at ${v.y.toFixed(3)}`);
  }
});
