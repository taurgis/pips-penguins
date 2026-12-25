// The pieces of the game: one for the start screen and one per place in the snow. Pure, frozen data.
//
// Every theme fixes a key, a harmony scale (major, which holds the major
// pentatonic, so no melody or effect note ever clashes), a calm tempo, the
// instruments and how loud each layer is. All have a written tune (tunes.js). There is no drum: this is music to think by.

import { TUNES } from './tunes.js';

const deepFreeze = (value) => {
  if (value && typeof value === 'object') {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value;
};

const LAYERS = { pad: 1, keys: 1, arp: 0.75, melody: 0.85, counter: 1, bass: 0.6, shaker: 0.35, tick: 0.3, bell: 0.35, fill: 0.3 };
/** A song writes its own loudness into every note; these only turn a whole layer down. */
const SONG_LAYERS = { pad: 1, keys: 1, arp: 1, melody: 1, counter: 1, bass: 1, shaker: 1, tick: 1, bell: 1, fill: 1 };

const make = ({ layers = {}, ...theme }) => ({
  melody: 'pentatonic', swing: 0, reverb: 0.34, leadOctave: 12, cadence: 4, ...theme, layers: { ...LAYERS, ...layers },
});

/**
 * A theme with a written tune (tunes.js). `band` says which instrument does what;
 * `low` is the weight of the bass; `level` turns the whole theme up or down.
 */
const song = (id, { band, level = 1, reverb, home }) => {
  const { tonic, bpm, beats, chords, tune } = TUNES[id];
  const layers = Object.fromEntries(Object.entries(SONG_LAYERS).map(([name, weight]) => [name, weight * level]));
  return make({ id, tonic, bpm, harmony: 'major', reverb, home, swing: (band.swing ?? 0) * 2, layers, song: { beats, chords, tune, band } });
};

export const THEMES = deepFreeze({
  // Start screen: marimba over a felt piano, small bells.
  menu: song('menu', {
    reverb: 0.4, level: 1.809,
    band: { lead: 'marimba', lead2: 'celesta', keys: 'pizz', arp: 'kalimba', counter: 'clarinet', top: 'celesta', shaker: true, swing: 0.05, pad: true, low: 0.62 },
  }),
  // Sunny floe: a waddling clarinet, plucked strings, a wood block.
  floe: song('floe', {
    reverb: 0.34, level: 1.201,
    band: { lead: 'clarinet', lead2: 'marimba', keys: 'pizz', arp: 'pizz', counter: 'felt', top: 'celesta', wood: true, pad: true, swing: 0.08, low: 0.66 },
  }),
  // Snow slide: the celesta as a glockenspiel, a brush.
  slide: song('slide', {
    reverb: 0.36, level: 1.914,
    band: { lead: 'celesta', lead2: 'marimba', keys: 'pizz', arp: 'pizz', counter: 'felt', top: 'celesta', shaker: true, swing: 0.12, pad: true, low: 0.62 },
  }),
  // Ice crystals: celesta and thumb piano in a wide echo.
  crystal: song('crystal', {
    reverb: 0.52, level: 1.566,
    band: { lead: 'celesta', lead2: 'kalimba', keys: 'pizz', arp: 'kalimba', counter: 'felt', top: 'celesta', pad: true, low: 0.55 },
  }),
  // Whale bay, three quarter time: flute, a small organ as an accordion.
  bay: song('bay', {
    reverb: 0.48, level: 0.895,
    band: { lead: 'flute', lead2: 'organ', keys: 'pizz', arp: 'pizz', counter: 'clarinet', top: 'celesta', pad: true, low: 0.58 },
  }),
  // Northern lights: the celesta as a music box over a pad.
  aurora: song('aurora', {
    reverb: 0.52, level: 1.448,
    band: { lead: 'celesta', lead2: 'felt', keys: 'pad', arp: 'kalimba', counter: 'clarinet', top: 'celesta', low: 0.55 },
  }),
  // Snowstorm: a marching clarinet for the bassoon, short strings, a wood block.
  storm: song('storm', {
    reverb: 0.34, level: 1.166,
    band: { lead: 'clarinet', lead2: 'organ', keys: 'pizz', arp: 'pizz', counter: 'felt', top: 'celesta', wood: true, pad: true, low: 0.66 },
  }),
  // Penguin party: the organ as an accordion, marimba for the xylophone.
  party: song('party', {
    reverb: 0.34, level: 1.067,
    band: { lead: 'organ', lead2: 'marimba', keys: 'pizz', arp: 'pizz', counter: 'felt', top: 'celesta', shaker: true, wood: true, swing: 0.05, pad: true, low: 0.62 },
  }),
});

/** The start screen, the map and the colony play `menu`; every place has a theme of its own name. */
export function themeForScene(scene) {
  return Object.prototype.hasOwnProperty.call(THEMES, scene) ? scene : 'menu';
}
