/**
 * @file The island of the colony in the canvas of the start screen. An empty
 * picture: package R1 replaces this file (docs/plan.md).
 */

import { PerspectiveCamera, Scene } from 'three';

export function createColonyScene() {
  return {
    scene: new Scene(),
    camera: new PerspectiveCamera(),
    lively: false,
    settled: true,
    /** @param {{ guests: string[], treasures: string[], arriving?: string }} _colony */
    show(_colony) {},
    /** @param {number} _width @param {number} _height */
    resize(_width, _height) {},
    /** @param {number} _x @param {number} _y @returns {string | null} */
    at: (_x, _y) => null,
    /** @param {string} [_key] */
    act(_key) {},
    /** @param {import('../../contracts.js').QualityPreset} _preset */
    setQuality(_preset) {},
    /** @param {boolean} _calm */
    setCalm(_calm) {},
    /** @param {number} _dt @returns {boolean} whether the picture changed */
    update: (_dt) => false,
    dispose() {},
  };
}
