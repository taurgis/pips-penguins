/**
 * @file A button that has only just appeared waits a moment before a finger counts. A child often
 * taps the same place again: the second tap on Next would land on Help of the next level, where Pip
 * then makes a move of his own, and a tap after the last swap would leave the card before it was
 * seen. Home answers at once, and so does a key.
 */

/** Long enough for a second and a third tap, short enough not to be felt by somebody who reads. */
export const SETTLE_MS = 600;

/** @param {Iterable<Element>} buttons those that have just appeared */
export function settle(buttons) {
  const waiting = [...buttons].filter((button) => button.getAttribute('data-key') !== 'home');
  // `aria-disabled` and not `disabled`: the button keeps the focus and its look.
  for (const button of waiting) button.setAttribute('aria-disabled', 'true');
  setTimeout(() => {
    for (const button of waiting) button.removeAttribute('aria-disabled');
  }, SETTLE_MS);
}

/** A finger on a button that still waits goes no further. @param {HTMLElement} node round the buttons */
export function guardSettling(node) {
  node.addEventListener('click', (event) => {
    // A key that presses a button counts no clicks.
    if (!event.detail) return;
    const button = /** @type {Element} */ (event.target).closest?.('button[aria-disabled="true"]');
    if (!button) return;
    event.stopPropagation();
    event.preventDefault();
  }, true);
}
