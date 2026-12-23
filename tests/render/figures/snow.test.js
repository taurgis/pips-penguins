/** Fresh snow and ice blocks as shapes: their size, their cost and how they read without colour. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Color, Vector3 } from 'three';
import { blockShapes, BLOCK_COLOURS } from '../../../src/render/figures/block.js';
import { snowShapes, SNOW_COLOURS } from '../../../src/render/figures/snow.js';
import { ICE } from '../../../src/render/places/floe.js';
import { BLOCK } from '../../../src/render/swim/body.js';
import { DETAIL } from '../../../src/render/engine/geo.js';

const QUALITIES = ['high', 'balanced', 'saver'];
const triangles = (geometry) => (geometry.index ?? geometry.attributes.position).count / 3;
const points = (geometry) => Array.from({ length: geometry.attributes.position.count }, (_, i) => new Vector3().fromBufferAttribute(geometry.attributes.position, i));

/** How light a colour is, 0 to 100, as an eye sees it. */
function lightness(colour) {
  const { r, g, b } = new Color(colour);
  const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y;
}

test('an ice block stays in the balls that the swimmers keep clear of', () => {
  for (const preset of QUALITIES) {
    for (const at of points(blockShapes(DETAIL[preset]).block)) {
      // the frosty foot is paint on the ice
      if (at.y < 0.05) continue;
      const out = Math.min(...BLOCK.map(([x, y, z, r]) => Math.hypot(at.x - x, at.y - y, at.z - z) - r));
      assert.ok(out <= 0.03, `${preset}: ${at.toArray().map((v) => v.toFixed(2))} is ${out.toFixed(3)} out`);
    }
  }
});

test('a heap of snow stays low and on its spot', () => {
  for (const preset of QUALITIES) {
    for (const at of points(snowShapes(DETAIL[preset]).heap)) {
      assert.ok(at.y < 0.2, `${preset}: ${at.y} high`);
      assert.ok(Math.abs(at.x) <= 0.5 && Math.abs(at.z) <= 0.6, `${preset}: ${at.x}, ${at.z}`);
    }
  }
});

test('three heaps and three blocks fit in the budget of the ideas', () => {
  const BUDGET = [15_000, 7_500, 3_000];
  QUALITIES.forEach((preset, i) => {
    const d = DETAIL[preset];
    const snow = snowShapes(d);
    const block = blockShapes(d);
    // High draws the ink line too, and the shadow of nothing: neither casts one
    const passes = preset === 'high' ? [snow.heap, snow.ink, block.block, block.ink] : [snow.heap, block.block];
    const count = 3 * passes.reduce((sum, geometry) => sum + triangles(geometry), 0);
    assert.ok(count <= BUDGET[i], `${preset}: ${count}`);
  });
});

test('snow and a block can be told from the ice without colour', () => {
  const apart = (a, b, least) => assert.ok(Math.abs(lightness(a) - lightness(b)) >= least, `${a} and ${b}: ${Math.abs(lightness(a) - lightness(b)).toFixed(0)}`);
  apart(ICE.top, SNOW_COLOURS.rim, 20);
  apart(SNOW_COLOURS.top, SNOW_COLOURS.print, 30);
  apart(ICE.top, BLOCK_COLOURS.body, 30);
});
