/**
 * @file The drawing of the game: Pip cheek to cheek with a penguin in a red bobble hat,
 * the name and the colours. The series rule is Pip's face from the front plus the one
 * thing of this game, on one flat colour. Change it here and run `npm run images`: that
 * redraws the icons, the launch images and the drawings in index.html (loading screen,
 * name on the start screen, error screens).
 *
 * Head and scarf are Pip's Pocket Forts' own (`pip-fox` in its index.html, MIT, same
 * author), so that he is the same fox in every game.
 */

import { INK } from '../../src/shared/colors.js';
import { MAIN, NAME_WIDTH, PENGUIN_X, TOP } from './name.mjs';

/** The one flat colour behind the icon: ice blue, which no other Pip game uses. */
export const GROUND = '#c6e9fb';
/** The penguin of the board: its back, its front, its beak and feet, and its red hat. */
const NAVY = '#34405f';
const CREAM = '#fffbf1';
const BEAK = '#ffa43d';
const RED = '#ff5c63';
const SUN = '#ffc53d';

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
  `<path d="M72 95 97 97 90 103 96 110 77 109z" fill="#19b8d0" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
  `<path d="M39 91c12 7 30 7 42 0l4 10c-15 9-35 9-50 0z" fill="#19b8d0" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
];

/** The outline of the penguin's back and head, round 0 0. */
const BACK = 'M0-30c14 0 21 10 22 24 5 6 7 13 7 20 0 13-12 20-29 20s-29-7-29-20c0-7 2-14 7-20 1-14 8-24 22-24z';
const FLIPPERS = ['M-20 0c-10 6-16 17-15 24 7 0 13-6 18-13z', 'M20 0c10 6 16 17 15 24-7 0-13-6-18-13z'];

/** A penguin as on the board, round 0 0: her bobble at -50, her feet at 39, 72 wide. */
const PENGUIN = [
  `<g fill="${BEAK}" stroke="${INK}" stroke-width="3"><ellipse cx="-11" cy="34" rx="10" ry="5"/><ellipse cx="11" cy="34" rx="10" ry="5"/></g>`,
  `<g fill="${NAVY}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"><path d="${FLIPPERS[0]}"/><path d="${FLIPPERS[1]}"/><path d="${BACK}"/></g>`,
  `<ellipse cx="0" cy="16" rx="20" ry="17" fill="${CREAM}"/>`,
  `<g fill="${CREAM}"><ellipse cx="-8.5" cy="-11" rx="10" ry="10.5"/><ellipse cx="8.5" cy="-11" rx="10" ry="10.5"/></g>`,
  `<circle cx="-7.5" cy="-11" r="4" fill="${INK}"/><circle cx="7.5" cy="-11" r="4" fill="${INK}"/>`,
  '<circle cx="-6.2" cy="-12.4" r="1.4" fill="#fff"/><circle cx="8.8" cy="-12.4" r="1.4" fill="#fff"/>',
  `<path d="M-6-5q6-3 12 0L0 4z" fill="${BEAK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
  `<g fill="${RED}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="m9 7 9 16-10 2-5-16z"/><path d="M-22 1q22 11 44 0l2 8q-24 13-48 0z"/></g>`,
  `<path d="M-21-21c1-26 41-26 42 0z" fill="${RED}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`,
  `<rect x="-23" y="-25" width="46" height="9" rx="4.5" fill="${CREAM}" stroke="${INK}" stroke-width="3"/>`,
  `<circle cx="0" cy="-42" r="7.5" fill="${CREAM}" stroke="${INK}" stroke-width="3"/>`,
];

/** Pip, and the penguin cheek to cheek with him. */
const EMBLEM = [
  ...HEAD,
  '<g transform="translate(105 84) scale(0.96)">',
  ...PENGUIN.map((line) => `  ${line}`),
  '</g>',
];

/** Cream letters with ink behind them, for the sea and for every sky. */
const letters = (d) =>
  `<path fill="${CREAM}" stroke="${INK}" stroke-width="14" stroke-linejoin="round" paint-order="stroke" d="${d}"/>`;

/** The name with the yellow line of the series under it, and a penguin for the I. */
const NAME = [
  letters(TOP),
  `<rect x="0" y="238" width="${NAME_WIDTH}" height="22" rx="11" fill="${SUN}"/>`,
  letters(MAIN),
  `<g transform="translate(${PENGUIN_X} 155) scale(1.82)">`,
  // A cream edge, so that her dark back stands out against a night sky.
  `  <g fill="${CREAM}" stroke="${CREAM}" stroke-width="11" stroke-linejoin="round"><path d="${FLIPPERS[0]}"/><path d="${FLIPPERS[1]}"/><path d="${BACK}"/></g>`,
  ...PENGUIN.map((line) => `  ${line}`),
  '</g>',
];

/** What each drawing fills; the screens use the same numbers. */
export const BOXES = {
  pip: '20 4 124 124',
  name: `-10 -14 ${NAME_WIDTH + 20} 284`,
};

/**
 * Where the drawing stands in an icon: the size of one unit and the point in the middle. A
 * maskable icon keeps everything inside the circle that every launcher keeps.
 */
const ICON = { scale: 3.1, x: 82, y: 68 };
const MASKABLE = { scale: 2.55, x: 81, y: 68 };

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

/** The drawings as index.html holds them, once, for every screen to use. */
export function drawings() {
  const group = (id, lines) => [`      <g id="${id}">`, ...lines.map((line) => `        ${line}`), '      </g>'];
  return [
    '  <svg width="0" height="0" style="position:absolute" aria-hidden="true">',
    '    <defs>',
    ...group('pip-emblem', EMBLEM),
    ...group('pip-name', NAME),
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
