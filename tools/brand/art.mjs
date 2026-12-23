/**
 * @file The drawing of the game: Pip with a penguin in a bobble hat, and the colours. The
 * series rule is Pip's face from the front plus the one thing of this game, on one flat
 * colour. Change it here and run `npm run images`: that redraws the icons, the launch
 * images and the drawing in index.html (loading screen, error screens).
 *
 * A first version from package A0; package BR draws the icon and the name (docs/plan.md).
 * Head and scarf are Pip's Pocket Forts' own (`pip-fox` in its index.html, MIT, same
 * author), so that he is the same fox in every game.
 */

import { INK, SEA } from '../../src/shared/colors.js';

/** The one flat colour behind the icon: the sea of the game. */
export const GROUND = SEA;

/** Pip from the front, in a field of 120 by 120 with his ears at the top. */
const HEAD = [
  `<path d="M28 42 25 12l24 17m43 13L95 12 71 29" fill="#e87b3c" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
  `<path d="m30 25 3 14 10-8zm60 0-3 14-10-8z" fill="${INK}"/>`,
  `<path d="M27 47c0-19 15-29 33-29s33 10 33 29v15c0 20-15 31-33 31S27 82 27 62z" fill="#f29a4a" stroke="${INK}" stroke-width="4"/>`,
  '<path d="M30 60c8-2 15-8 19-17 4 8 9 12 14 12s10-4 14-12c4 9 11 15 17 17 0 18-11 29-29 29S30 78 30 60z" fill="#fff3d6"/>',
  `<circle cx="45" cy="52" r="4.5" fill="${INK}"/><circle cx="75" cy="52" r="4.5" fill="${INK}"/>`,
  '<circle cx="46.5" cy="50.5" r="1.4" fill="#fff"/><circle cx="76.5" cy="50.5" r="1.4" fill="#fff"/>',
  `<path d="m54 68 6-4 6 4-6 5z" fill="${INK}"/>`,
  `<path d="M60 73v4m0 0c-4 5-9 4-11 1m11-1c4 5 9 4 11 1" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  `<path d="M39 91c12 7 30 7 42 0l4 10c-15 9-35 9-50 0z" fill="#19b8d0" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
  `<path d="m77 99 12 12-16-2z" fill="#ff6f61" stroke="${INK}" stroke-width="3"/>`,
];

/** A penguin in a red bobble hat, round 0 0, 44 wide and 62 high. */
const PENGUIN = [
  `<ellipse cx="0" cy="8" rx="20" ry="26" fill="${INK}" stroke="#fffbf1" stroke-width="3"/>`,
  '<ellipse cx="0" cy="11" rx="14" ry="21" fill="#fffbf1"/>',
  `<circle cx="-5" cy="-1" r="3" fill="${INK}"/><circle cx="5" cy="-1" r="3" fill="${INK}"/>`,
  '<path d="m-6 5 6 8 6-8z" fill="#ffa43d"/>',
  '<path d="M-14 34h11m6 0h11" stroke="#ffa43d" stroke-width="6" stroke-linecap="round"/>',
  `<path d="M-17-12c2-15 32-15 34 0z" fill="#ff4f62" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
  `<circle cx="0" cy="-26" r="6" fill="#fffbf1" stroke="${INK}" stroke-width="3"/>`,
];

/** Pip, and the penguin beside his chin. */
const EMBLEM = [
  ...HEAD,
  '<g transform="translate(104 82)">',
  ...PENGUIN.map((line) => `  ${line}`),
  '</g>',
];

/** What the drawing fills; the screens use the same numbers. */
export const BOXES = { pip: '8 0 124 124' };

/**
 * Where the drawing stands in an icon: the size of one unit and the point in the middle. A
 * maskable icon keeps everything inside the circle that every launcher keeps.
 */
const ICON = { scale: 3.5, x: 72, y: 62 };
const MASKABLE = { scale: 2.7, x: 72, y: 62 };

/** The square icon, 512 wide. @param {{ rounded?: boolean, maskable?: boolean }} [look] */
export function iconSvg({ rounded = false, maskable = false } = {}) {
  const { scale, x, y } = maskable ? MASKABLE : ICON;
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">',
    `  <rect width="512" height="512"${rounded ? ' rx="112"' : ''} fill="${GROUND}"/>`,
    `  <g transform="translate(256 256) scale(${scale}) translate(${-x} ${-y})">`,
    ...EMBLEM.map((line) => `    ${line}`),
    '  </g>',
    '</svg>',
    '',
  ].join('\n');
}

/** The drawing as index.html holds it, once, for every screen to use. */
export function drawings() {
  return [
    '  <svg width="0" height="0" style="position:absolute" aria-hidden="true">',
    '    <defs>',
    '      <g id="pip-emblem">',
    ...EMBLEM.map((line) => `        ${line}`),
    '      </g>',
    '    </defs>',
    '  </svg>',
  ].join('\n');
}

/** Screens of iPhones and iPads: width and height in points, upright, and pixels per point. */
const DEVICES = [
  [320, 568, 2], [375, 667, 2], [414, 736, 3], [375, 812, 3], [414, 896, 2], [414, 896, 3],
  [390, 844, 3], [428, 926, 3], [393, 852, 3], [430, 932, 3], [402, 874, 3], [420, 912, 3], [440, 956, 3],
  // iPhone Duo, closed and open.
  [466, 678, 3], [669, 951, 3],
  [744, 1133, 2], [768, 1024, 2], [810, 1080, 2], [834, 1112, 2], [820, 1180, 2], [834, 1194, 2],
  [834, 1210, 2], [1024, 1366, 2], [1032, 1376, 2],
];

/** Each device upright and on its side, because a child often holds an iPad sideways. */
export const LAUNCH = DEVICES.flatMap(([width, height, ratio]) => ['portrait', 'landscape'].map((orientation) => {
  const [w, h] = orientation === 'portrait' ? [width, height] : [height, width];
  return { width, height, ratio, orientation, view: { width: w, height: h }, file: `splash/splash-${w * ratio}x${h * ratio}.png` };
}));

/** iOS shows a launch image only if one of these fits the device exactly. */
const launchLinks = () => LAUNCH.map(({ width, height, ratio, orientation, file }) =>
  `  <link rel="apple-touch-startup-image" href="./${file}" media="(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: ${orientation})">`,
).join('\n');

/** Put `text` between the lines `<!-- name -->` and `<!-- /name -->`. */
function between(html, name, text) {
  const pattern = new RegExp(`(<!-- ${name} -->\\n)(?:[\\s\\S]*?\\n)??([ \\t]*<!-- /${name} -->)`);
  if (!pattern.test(html)) throw new Error(`index.html: the ${name} marks are missing`);
  return html.replace(pattern, (_, open, close) => `${open}${text}\n${close}`);
}

export const withDrawings = (html) => between(between(html, 'launch-images', launchLinks()), 'drawings', drawings());
