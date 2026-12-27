/**
 * @file A try-out of a steady 30 pictures a second (IM4 of pips-engine), to compare
 * on a real tablet: only with `?rustig` behind the address. Without it the game is
 * as it always is. The small "30" in the corner says the try-out is on, as an old
 * copy of the game that the browser still holds would not show it.
 */

import './trial.css';

export const steadyTrial = new URLSearchParams(window.location.search).has('rustig');

if (steadyTrial) {
  const mark = document.createElement('div');
  mark.className = 'trial-mark';
  mark.setAttribute('aria-hidden', 'true');
  mark.textContent = '30';
  document.body.append(mark);
}
