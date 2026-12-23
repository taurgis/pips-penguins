/**
 * @file The colony screen: there is none yet, so the start screen has no button
 * for it (docs/design.md section 9). Package R1 replaces this file.
 */

/**
 * `draw` is called once the node is on the page and answers what to focus.
 * `back` says whether the back button had a page of its own to leave.
 * @typedef {(deps: {
 *   callbacks: import('../../contracts.js').HomeCallbacks, back: HTMLElement,
 *   stage: ReturnType<typeof import('./stage.js').createStageHost>
 * }) => { node: HTMLElement, draw(): HTMLElement, back?(): boolean, close?(): void }} ColonyScreen
 */

/** @type {ColonyScreen|null} */
export const createColonyScreen = null;
