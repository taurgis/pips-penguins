/**
 * @file The canvas of the start screen and the colony. A stand-in from package
 * A0 that draws nothing; H1 makes the start screen's, R1 the colony
 * (docs/plan.md).
 */

/** @param {HTMLCanvasElement} _canvas @returns {import('../../contracts.js').StageView} */
export function createStage(_canvas) {
  return {
    showPip() {},
    showColony() {},
    at: () => null,
    act() {},
    setCalm() {},
    update() {},
    resize() {},
    dispose() {},
    lively: false,
    settled: true,
  };
}
