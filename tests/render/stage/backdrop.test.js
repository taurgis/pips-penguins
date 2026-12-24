/**
 * @file The picture behind Pip: drawn once, laid behind him in every frame, and
 * drawn anew when told to. With a renderer that only writes down what it is asked.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera, Scene } from 'three';
import { createBackdrop, STILL } from '../../../src/render/stage/backdrop.js';

function setup() {
  const log = [];
  const scene = new Scene();
  const camera = new PerspectiveCamera();
  let width = 100;
  const renderer = {
    autoClear: true,
    clear: () => {},
    clearDepth: () => {},
    render: (what) => {
      if (what !== scene) log.push('picture');
      else if (camera.layers.mask !== 1 << STILL) log.push('moving');
      // Only the renderer's own clear leaves the sky see-through from the start.
      else log.push(renderer.autoClear ? 'still' : 'still on black');
    },
    getDrawingBufferSize: (into) => into.set(width, 50),
    copyFramebufferToTexture: (texture) => log.push(`copy ${texture.image.width}`),
  };
  const backdrop = createBackdrop(/** @type {any} */ (renderer));
  const draw = () => {
    log.length = 0;
    backdrop.draw(scene, camera);
    return [...log];
  };
  return { backdrop, draw, camera, renderer, turn: (next) => { width = next; } };
}

test('what stands still is drawn once, and copied', () => {
  const { draw, camera, renderer } = setup();
  assert.deepEqual(draw(), ['still', 'copy 100', 'picture', 'moving']);
  assert.deepEqual(draw(), ['picture', 'moving']);
  assert.equal(camera.layers.mask, 1, 'back on the first layer');
  assert.equal(renderer.autoClear, true, 'as it was, for the other picture');
});

test('after a turned screen, a lost context or another quality it is drawn anew', () => {
  const { backdrop, draw, turn } = setup();
  draw();
  backdrop.forget();
  turn(200);
  assert.deepEqual(draw(), ['still', 'copy 200', 'picture', 'moving']);
  backdrop.free();
  assert.deepEqual(draw(), ['still', 'copy 200', 'picture', 'moving']);
  backdrop.dispose();
});
