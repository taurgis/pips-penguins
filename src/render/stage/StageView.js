/**
 * @file Pip on the start screen and the colony, in one canvas of their own. What
 * Pip's picture shows is in stageScene.js, the colony's in colony.js. It draws
 * only when the picture changed. On the start screen the canvas is the whole
 * screen, and `resize` says which part of it is Pip's. What stands still behind
 * him is drawn once (backdrop.js).
 */

import { WebGLRenderer } from 'three';
import { describeDevice, rest } from '../engine/Engine.js';
import { isOld, pixelRatioFor } from '../engine/quality.js';
import { GRADE } from '../engine/tone.js';
import { createBackdrop } from './backdrop.js';
import { createColonyScene } from './colony.js';
import { createStageScene } from './stageScene.js';

/** @param {HTMLCanvasElement} canvas @returns {import('../../contracts.js').StageView} */
export function createStage(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  // The same colours as the board.
  renderer.toneMapping = GRADE;
  const old = isOld(describeDevice(renderer));
  const pip = createStageScene({ old });
  const backdrop = createBackdrop(renderer);
  /** @type {ReturnType<typeof createColonyScene>|null} made at the first visit */
  let colony = null;
  /** @type {typeof pip | ReturnType<typeof createColonyScene>} the picture that is up */
  let content = pip;
  let calm = false;
  let lost = false;
  /** How sharp the picture is: the quality that was chosen, or the middle one for 'auto'. */
  let preset = /** @type {import('../../contracts.js').QualityPreset} */ ('balanced');
  /** Pip's part of a canvas that is the whole screen, or null when it is all his. */
  let room = null;

  function draw() {
    if (lost) return;
    if (content === pip) backdrop.draw(content.scene, content.camera);
    else renderer.render(content.scene, content.camera);
  }

  /** Only after the canvas has its place: the size of another screen may still be on it. */
  function resize(next) {
    if (next !== undefined) room = next;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    // The open water has little in it, so it may have a quarter more pixels than a board.
    renderer.setPixelRatio(pixelRatioFor(preset, window.devicePixelRatio, room ? width * 0.8 : width, height, old));
    renderer.setSize(width, height, false);
    backdrop.forget();
    content.resize(width, height, room);
    content.update(0);
    draw();
  }

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    lost = true;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    // The copy was lost with the rest.
    backdrop.forget();
    draw();
  });

  return {
    showPip(place, guests) {
      content = pip;
      pip.setCalm(calm);
      pip.setQuality(preset);
      pip.showPip(place, guests);
      // Another place, or another canvas since the last visit.
      backdrop.forget();
    },
    showColony(shown, sound) {
      colony ??= createColonyScene();
      backdrop.free();
      content = colony;
      colony.setCalm(calm);
      colony.setQuality(preset);
      colony.show(shown, sound);
    },
    at(x, y) {
      const box = canvas.getBoundingClientRect();
      return content.at(x - box.left, y - box.top);
    },
    act: (key) => content.act(key),
    setQuality(choice) {
      const next = choice === 'auto' ? 'balanced' : choice;
      if (next === preset) return;
      preset = next;
      content.setQuality(preset);
      resize();
    },
    setCalm(next) {
      calm = next;
      content.setCalm(next);
    },
    get lively() { return content.lively; },
    get settled() { return content.settled; },
    update(dt) {
      if (content.update(dt)) draw();
    },
    resize,
    rest() {
      backdrop.free();
      // Off the page until the child comes back, and resize() asks for the buffers again.
      if (!lost) rest(renderer);
    },
    dispose() {
      pip.dispose();
      colony?.dispose();
      backdrop.dispose();
      renderer.dispose();
    },
  };
}
