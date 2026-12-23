/**
 * @file Every place and time of a dive, a slide and a swimmer. Numbers only: no Three.js and no DOM.
 * The board draws what these say (docs/architecture.md section 2).
 */

export { ballsOf, BLOCK, PIP } from './body.js';
export { glideSteps, planGlide } from './glide.js';
export { createSwim } from './pool.js';
export { stageOf } from './stage.js';
export { planSwap } from './swap.js';
export { onFloe } from './pose.js';
export { planTurn, turnSteps } from './turn.js';
