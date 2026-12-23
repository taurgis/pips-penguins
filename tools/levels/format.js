/** @file A level written as it goes into a part file. */

/** @typedef {import('../../src/contracts.js').Level} Level */

const HEAD = ['id', 'place', 'role', 'dots'];
const ORDER = [...HEAD, 'rows', 'floor', 'four', 'floes', 'pip', 'goal', 'plan', 'outside', 'lesson'];

/** A value on one line, with the quotes and spaces of the other source files. */
function inline(/** @type {any} */ value) {
  if (typeof value === 'string') return `'${value.replaceAll('\\', '\\\\').replaceAll('\'', '\\\'')}'`;
  if (Array.isArray(value)) return `[${value.map(inline).join(', ')}]`;
  if (value && typeof value === 'object') {
    return `{ ${Object.entries(value).filter(([, v]) => v !== undefined).map(([k, v]) => `${k}: ${inline(v)}`).join(', ')} }`;
  }
  return String(value);
}

/** One level, indented for the list in a part file. Fields this tool does not know stay. */
export function formatLevel(/** @type {Level} */ level) {
  const record = /** @type {Record<string, any>} */ (level);
  const has = (/** @type {string} */ key) => record[key] !== undefined;
  const field = (/** @type {string} */ key) => `${key}: ${inline(record[key])}`;
  const rest = Object.keys(level).filter((key) => !ORDER.includes(key));
  return [
    `  { ${HEAD.filter(has).map(field).join(', ')},`,
    ...[...ORDER.slice(HEAD.length), ...rest].filter(has).map((key) => `    ${field(key)},`),
    '  },',
  ].join('\n');
}

/** A whole part file of levels, with one sentence above each. */
export const formatFile = (/** @type {Level[]} */ levels, /** @type {string[]} */ comments = []) => [
  '/** @type {import(\'../contracts.js\').Level[]} */',
  'export const LEVELS = [',
  ...levels.map((level, i) => [comments[i] ? `  // ${comments[i]}` : '', formatLevel(level)].filter(Boolean).join('\n')),
  '];',
  '',
].join('\n');
