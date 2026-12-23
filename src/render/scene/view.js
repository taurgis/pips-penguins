/**
 * @file The camera of the stand-in board: it looks down at 56 degrees, fits the
 * floe and Pip into the room the buttons leave free, and turns a finger into a
 * point of the floe and back. Package B1 replaces it (docs/plan.md).
 */

import { Vector3 } from 'three';

const DOWN = (56 * Math.PI) / 180;
/** Open water kept in view round the ice and Pip. */
const MARGIN = 0.35;
/** A finger aims at the middle of a figure, not at its feet. */
export const AIM = 0.36;

/** @param {import('../../contracts.js').Engine} engine */
export function createView(engine) {
  const { camera, canvas } = engine;
  let insets = { top: 0, right: 0, bottom: 0, left: 0 };
  /** The corners of what has to be seen. @type {Vector3[]} */
  let corners = [];
  const middle = new Vector3();
  let fitted = '';
  const point = new Vector3();

  function place(distance) {
    camera.position.set(middle.x, Math.sin(DOWN) * distance, middle.z + Math.cos(DOWN) * distance);
    camera.lookAt(middle);
    camera.updateMatrixWorld(true);
  }

  function fit() {
    fitted = `${engine.width}x${engine.height}`;
    if (!corners.length) return;
    const { width, height } = engine;
    const { top, right, bottom, left } = insets;
    // The middle of the picture goes to the middle of the free room.
    camera.setViewOffset(width, height, (right - left) / 2, (bottom - top) / 2, width, height);
    const roomX = Math.max(0.2, (width - left - right) / width);
    const roomY = Math.max(0.2, (height - top - bottom) / height);
    const shiftX = (left - right) / width;
    const shiftY = (bottom - top) / height;
    const fits = () => corners.every((corner) => {
      point.copy(corner).project(camera);
      return Math.abs(point.x - shiftX) <= roomX && Math.abs(point.y - shiftY) <= roomY;
    });
    let near = 4;
    let far = 190;
    for (let i = 0; i < 30; i += 1) {
      const half = (near + far) / 2;
      place(half);
      if (fits()) far = half;
      else near = half;
    }
    place(far);
  }

  const box = () => canvas.getBoundingClientRect();

  return {
    /** @param {import('../../contracts.js').FloePlan} plan */
    frame(plan) {
      const xs = [-plan.half[0], plan.half[0], ...Object.values(plan.seats).flatMap(([x]) => [x - 0.6, x + 0.6])];
      const zs = [-plan.half[1], plan.half[1], ...Object.values(plan.seats).map(([, z]) => z + 0.4)];
      const [west, east] = [Math.min(...xs) - MARGIN, Math.max(...xs) + MARGIN];
      const [back, front] = [Math.min(...zs) - MARGIN, Math.max(...zs) + MARGIN];
      corners = [west, east].flatMap((x) => [back, front].flatMap((z) => [new Vector3(x, 0, z), new Vector3(x, 1, z)]));
      middle.set((west + east) / 2, 0, (back + front) / 2);
      fit();
    },
    /** @param {import('../../contracts.js').Insets} next */
    setInsets(next) {
      insets = { ...next };
      fit();
    },
    /** Fit again after a resize. */
    check() {
      if (fitted !== `${engine.width}x${engine.height}`) fit();
    },
    /** The point under a finger, at the height of `AIM`. @returns {[number, number]|null} x and z */
    toFloe(x, y) {
      const rect = box();
      point.set(((x - rect.left) / engine.width) * 2 - 1, 1 - ((y - rect.top) / engine.height) * 2, 0.5)
        .unproject(camera).sub(camera.position);
      if (point.y >= 0) return null;
      const reach = (AIM - camera.position.y) / point.y;
      return [camera.position.x + point.x * reach, camera.position.z + point.z * reach];
    },
    /** @returns {import('../../contracts.js').ScreenPoint} */
    toScreen(x, y, z) {
      const rect = box();
      point.set(x, y, z).project(camera);
      return { x: rect.left + ((point.x + 1) / 2) * engine.width, y: rect.top + ((1 - point.y) / 2) * engine.height };
    },
  };
}
