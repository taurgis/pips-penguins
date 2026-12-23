/**
 * @file The rainbow hat on the board. The hat is drawn with the other hats; here a band of six colours
 * runs along every row that it takes part in, on the ice under those who jump, so that a child sees
 * whom it helped. It grows out from the rainbow hat, stays a moment and fades. It is flat: nobody can
 * run into it, and it covers no face.
 */

import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { crewOf } from '../../../core/board.js';
import { planOf, spotAt } from '../../../shared/floe.js';
import { INK } from '../../../shared/colors.js';
import { paintAll } from '../../engine/geo.js';
import { onFloe, stand } from '../../swim/pose.js';

/** @typedef {import('../../../contracts.js').Level} Level */

const BOW = ['#ff4f62', '#ff9d2e', '#ffd23e', '#4fbf6a', '#2a9be6', '#9a6cf0'];
/** Width of one stripe, and of the ink line at each side. */
const STRIPE = 0.07;
const EDGE = 0.028;
const Y = 0.02;
/** Past the outer spots of the row. */
const PAST = 0.36;
/** Seconds to grow, to be seen, and to fade. */
const GROW_S = 0.18;
const SHOWN_S = 0.75;
const FADE_S = 0.3;
/** Rows at the same time, at most: a floe has no room for more. */
const MOST = 6;

/** A band one unit long along x, from -0.5 to 0.5, flat. */
function band() {
  const strip = (at, wide, colour) => {
    const geometry = paintAll(new PlaneGeometry(1, wide).rotateX(-Math.PI / 2).translate(0, 0, at), colour);
    geometry.deleteAttribute('uv');
    return geometry;
  };
  const half = (BOW.length * STRIPE) / 2;
  const parts = [
    strip(-half - EDGE / 2, EDGE, INK),
    ...BOW.map((colour, i) => strip(-half + STRIPE * (i + 0.5), STRIPE, colour)),
    strip(half + EDGE / 2, EDGE, INK),
  ];
  const whole = mergeGeometries(parts, false);
  for (const part of parts) part.dispose();
  return whole;
}

/** Who wears the rainbow hat. */
const starsOf = (/** @type {Level} */ level) => new Set(crewOf(level).flatMap((figure, id) => (figure.hat === 'rainbow' ? [id] : [])));

/**
 * The rows of one link that have a rainbow hat in them, with the spot where it is.
 * @param {(number|null)[]} spots who stood where when the rows were made
 */
export function starRows(/** @type {number[][]} */ rows, spots, /** @type {Set<number>} */ stars) {
  return rows.flatMap((row) => {
    const star = row.find((spot) => spots[spot] !== null && stars.has(/** @type {number} */ (spots[spot])));
    return star === undefined ? [] : [{ row, star }];
  });
}

/** What each level on a board holds, for the moments of its turns. @type {WeakMap<Level, any>} */
const held = new WeakMap();

/** @type {import('./index.js').BoardIdea} */
export const rainbow = {
  name: 'rainbow',
  uses: (level) => starsOf(level).size > 0,

  *steps(_preset, compile) {
    let geometry = null;
    let material = null;
    let mesh = null;
    yield () => {
      geometry = band();
      material = new MeshBasicMaterial({ vertexColors: true, toneMapped: false, transparent: true, depthWrite: false });
      mesh = new Mesh(geometry, material);
    };
    yield* compile(mesh);
    yield () => {
      geometry.dispose();
      material.dispose();
    };
  },

  props(level) {
    const plan = planOf(level);
    const stars = starsOf(level);
    const object = new Group();
    object.name = 'rainbow';
    object.userData.rainbow = { bands: 0 };
    // along the columns and along the rows, so that a band only ever leans with its floe
    const geometry = band();
    const deep = band().rotateY(Math.PI / 2);
    const material = () => new MeshBasicMaterial({ vertexColors: true, toneMapped: false, transparent: true, depthWrite: false });
    /** @type {{ mesh: any, age: number, from: number, to: [number, number], floe: number, across: boolean, aside: number }[]} */
    const bands = Array.from({ length: MOST }, () => {
      const mesh = new Mesh(geometry, material());
      mesh.name = 'rainbow band';
      mesh.visible = false;
      object.add(mesh);
      return { mesh, age: Infinity, from: 0, to: [0, 0], floe: 0, across: false, aside: 0 };
    });
    let next = 0;

    const prop = {
      object,
      stars,
      /** A row of this link: along these spots, out from the rainbow hat. */
      show(row, star) {
        const b = bands[next];
        next = (next + 1) % MOST;
        const [x0, z0] = spotAt(level, row[0]);
        const [x1, z1] = spotAt(level, row[row.length - 1]);
        const across = Math.abs(x1 - x0) > Math.abs(z1 - z0);
        const [sx, sz] = spotAt(level, star);
        const low = across ? x0 - PAST : z0 - PAST;
        const high = across ? x1 + PAST : z1 + PAST;
        Object.assign(b, {
          age: 0,
          across,
          from: across ? sx : sz,
          to: [low, high],
          floe: level.floes && (x0 + x1) / 2 > 0 ? 1 : 0,
          aside: across ? z0 : x0,
        });
        b.mesh.geometry = across ? geometry : deep;
        object.userData.rainbow.bands += 1;
      },
      /** A finger did not wait: nothing is left lying. */
      still() {
        for (const b of bands) b.age = Infinity;
      },
      update(picture, _state, dt, calm) {
        let busy = false;
        for (const b of bands) {
          b.age += dt;
          const shown = b.age < GROW_S + SHOWN_S + FADE_S;
          b.mesh.visible = shown;
          if (!shown) continue;
          busy = true;
          const grown = calm ? 1 : Math.min(1, b.age / GROW_S);
          const low = b.from + (b.to[0] - b.from) * grown;
          const high = b.from + (b.to[1] - b.from) * grown;
          const along = (low + high) / 2;
          const lean = picture.leans[b.floe] ?? { x: 0, z: 0 };
          const x = b.across ? along : b.aside;
          const z = b.across ? b.aside : along;
          // on its floe, which may lean
          const at = onFloe(stand({ x, y: Y, z }), lean, plan.floes[b.floe].middle);
          b.mesh.position.set(at.x, at.y, at.z);
          b.mesh.rotation.set(lean.x, 0, lean.z);
          const long = Math.max(0.01, high - low);
          b.mesh.scale.set(b.across ? long : 1, 1, b.across ? 1 : long);
          b.mesh.material.opacity = 0.92 * Math.min(1, (GROW_S + SHOWN_S + FADE_S - b.age) / FADE_S);
        }
        return busy;
      },
      dispose() {
        geometry.dispose();
        deep.dispose();
        for (const b of bands) b.mesh.material.dispose();
        held.delete(level);
      },
    };
    held.set(level, prop);
    return prop;
  },

  turn(turn, story, level) {
    const prop = held.get(level);
    if (!prop) return;
    let spots = turn.before.spots.slice();
    const { a, b } = turn.move;
    [spots[a], spots[b]] = [spots[b], spots[a]];
    turn.links.forEach((link, i) => {
      const found = starRows(link.rows, spots, prop.stars);
      if (found.length) {
        story.at(story.rows[i] ?? 0, () => {
          for (const { row, star } of found) prop.show(row, star);
          story.cue('rainbow');
        });
      }
      spots = link.state.spots;
    });
    story.at(story.end, () => prop.still(), { keep: true });
  },
};
