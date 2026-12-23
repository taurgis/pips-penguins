/**
 * @file The first picture of a level holds up the screen: a driver does much of a program's work at
 * its first draw, and every shape goes to the graphics chip. So the level is drawn once while a screen
 * covers the canvas, one mesh a step (contracts.js, `Board.rehearse`, `Engine.warm`), also what shows
 * nothing yet: the hand, a ring, a splash.
 */

/**
 * @param {import('../../contracts.js').Engine} engine
 * @param {any} root the board
 * @param {() => void} load hangs the level on the board
 * @yields {() => unknown}
 */
export function* rehearseSteps(engine, root, load) {
  yield load;
  /** @type {any[]} */
  const meshes = [];
  root.traverse((/** @type {any} */ node) => { if (node.isMesh) meshes.push(node); });
  for (const mesh of meshes) yield () => engine.warm(mesh);
}
