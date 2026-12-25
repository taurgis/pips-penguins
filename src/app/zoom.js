/**
 * @file Two fingers never zoom the game. `ui/base/no-zoom.css` says so to every
 * browser; Safari on iOS also has to be told at the gesture itself. The grown-ups
 * corner may zoom (a dialog card with `data-grownup`), and a page that is zoomed
 * in all the same can be pinched back: the attribute `data-zoomed` says so to the
 * style sheet.
 */

/** A scale this close to 1 is not zoomed. */
const ZOOMED = 1.01;

/**
 * @param {Document} doc
 * @param {{ scale: number, addEventListener(type: string, run: () => void): void }|null|undefined} view
 *   the visual viewport of the browser
 */
export function watchZoom(doc, view) {
  const zoomed = () => (view?.scale ?? 1) > ZOOMED;
  const note = () => doc.documentElement.toggleAttribute('data-zoomed', zoomed());
  view?.addEventListener('resize', note);
  note();
  for (const name of ['gesturestart', 'gesturechange']) {
    doc.addEventListener(name, (event) => {
      const target = /** @type {Element|null} */ (event.target);
      if (!zoomed() && !target?.closest?.('[data-grownup]')) event.preventDefault();
    }, { passive: false });
  }
}
