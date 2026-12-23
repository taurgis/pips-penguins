/**
 * @file Every position a level can reach, looked at in small pieces of time so that nothing
 * stutters. First all positions are walked, then, from the ones with the fewest penguins up, how many
 * swaps each still needs. A swap takes at least three penguins off the floe, so this order is right.
 * The session, the help and the level tools read it.
 */

import { ELEPHANT, codesOf, keyOfCodes, read, readLevel } from './board.js';
import { SIDES, afterSwap, isWonCodes, refusal } from './rules.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').State} State */
/** @typedef {import('../contracts.js').Move} Move */

/**
 * One position, wherever Pip stands. `edges`: every swap (and side of Pip) and the position it leads
 * to, null until looked at. `left`: how many swaps it still needs, -1 when it cannot be won from
 * here. `fewest`: the fewest penguins that can be left on the floe from here. Both are true only
 * when the study is done.
 * @typedef {{ codes: readonly number[], penguins: number, edges: { move: Move, to: number }[] | null,
 *             left: number, fewest: number }} Node
 */

/** How often the clock is read while marking: a position there costs next to nothing. */
const BATCH = 64;

/**
 * @param {Level} level
 * @param {{ walk?: boolean, cap?: number, now?: () => number }} [options] `walk: false`: Pip stays
 *   where the level puts him. `cap`: give up above this many positions.
 */
export function createStudy(level, options = {}) {
  const { walk = true, cap = 60000, now = () => performance.now() } = options;
  const floe = readLevel(level);
  const sides = !floe.pip ? [null] : walk ? SIDES : [level.pip];
  /** @type {Node[]} */
  const nodes = [];
  /** @type {Map<string, number>} */
  const index = new Map();
  let done = false;
  let over = false;
  let walked = 0;
  /** The positions by the number of penguins, while they are marked. @type {number[] | null} */
  let order = null;
  let marked = 0;
  /** `sees[d]`: what a player wins who looks d swaps ahead, by position. @type {Map<number, number>[]} */
  const sees = [];

  function add(/** @type {readonly number[]} */ codes) {
    const key = keyOfCodes(codes);
    let i = index.get(key);
    if (i === undefined) {
      i = nodes.length;
      const penguins = codes.filter((code) => code > 0 && code < ELEPHANT).length;
      nodes.push({ codes, penguins, edges: null, left: -1, fewest: penguins });
      index.set(key, i);
      done = false;
      order = null;
    }
    return i;
  }

  function expand(/** @type {Node} */ node) {
    /** @type {{ move: Move, to: number }[]} */
    const edges = [];
    for (const [a, b] of floe.pairs) {
      if (refusal(floe, node.codes, a, b)) continue;
      for (const pip of sides) {
        edges.push({ move: pip ? { a, b, pip } : { a, b }, to: add(afterSwap(floe, node.codes, a, b, pip).codes) });
      }
    }
    node.edges = edges;
  }

  function mark(/** @type {Node} */ node) {
    const edges = /** @type {{ to: number }[]} */ (node.edges);
    const won = isWonCodes(floe, node.codes);
    let left = won ? 0 : -1;
    let fewest = node.penguins;
    for (const { to } of edges) {
      const next = nodes[to];
      if (!won && next.left >= 0 && (left < 0 || next.left + 1 < left)) left = next.left + 1;
      fewest = Math.min(fewest, next.fewest);
    }
    node.left = left;
    node.fewest = fewest;
  }

  /** Work for about `ms`. True when there is nothing left to look at. */
  function run(/** @type {number} */ ms) {
    if (done) return true;
    // stop a little early: the last position that is looked at takes its own time
    const end = now() + ms - Math.min(1, ms / 4);
    while (walked < nodes.length) {
      if (nodes.length > cap) {
        over = true;
        done = true;
        return true;
      }
      expand(nodes[walked]);
      walked += 1;
      if (now() >= end) return false;
    }
    if (!order) {
      order = nodes.map((_, i) => i).sort((a, b) => nodes[a].penguins - nodes[b].penguins);
      marked = 0;
    }
    while (marked < order.length) {
      mark(nodes[order[marked]]);
      marked += 1;
      if (marked % BATCH === 0 && now() >= end) return false;
    }
    done = true;
    return true;
  }

  const finish = () => { while (!run(1000)); };

  /** The number of a position of this level, studied to the end. */
  function find(/** @type {State} */ state) {
    const i = add(codesOf(level, state));
    finish();
    return i;
  }

  /** Whether someone could still win k swaps on, or be won before. */
  function deep(/** @type {number} */ i, /** @type {number} */ k) {
    const node = nodes[i];
    return isWonCodes(floe, node.codes) || k === 0 || /** @type {{ to: number }[]} */ (node.edges).some(({ to }) => deep(to, k - 1));
  }

  function see(/** @type {number} */ i, /** @type {number} */ ahead) {
    const node = nodes[i];
    if (isWonCodes(floe, node.codes)) return 1;
    if (node.left < 0) return 0;
    sees[ahead] ??= new Map();
    let share = sees[ahead].get(i);
    if (share === undefined) {
      const open = /** @type {{ to: number }[]} */ (node.edges).filter(({ to }) => deep(to, ahead));
      share = open.length ? open.reduce((sum, { to }) => sum + see(to, ahead), 0) / open.length : 0;
      sees[ahead].set(i, share);
    }
    return share;
  }

  add(read(level).codes);

  return {
    level,
    get size() { return nodes.length; },
    get done() { return done; },
    /** There are more positions than the cap: whether it can be won stays unknown. */
    get over() { return over; },
    run,
    /** The share of positions from which it cannot be won; null until the study is done. */
    get dead() { return done && !over ? nodes.filter((node) => node.left < 0).length / nodes.length : null; },
    /**
     * A shortest way from here, or null when there is none. Each swap names the side of Pip that it
     * is meant for, his own as long as that is as short. It works until it knows.
     * @param {State} state @returns {Move[] | null}
     */
    plan(state) {
      let node = nodes[find(state)];
      if (over || node.left < 0) return null;
      /** @type {Move[]} */
      const way = [];
      let pip = state.pip;
      while (node.left > 0) {
        const left = node.left;
        const short = /** @type {{ move: Move, to: number }[]} */ (node.edges).filter(({ to }) => nodes[to].left === left - 1);
        const edge = short.find(({ move }) => (move.pip ?? null) === pip) ?? short[0];
        way.push(edge.move);
        pip = edge.move.pip ?? null;
        node = nodes[edge.to];
      }
      return way;
    },
    /** It cannot be won from here, wherever Pip stands; null while that is not known.
     *  @param {State} state @returns {boolean | null} */
    hopeless(state) {
      const codes = codesOf(level, state);
      if (isWonCodes(floe, codes)) return false;
      if (!done || over) return null;
      return nodes[find(state)].left < 0;
    },
    /** The share of tries that a player wins who looks `ahead` swaps on, picks anything that is not
     *  visibly stuck there, and never steps back. It works until it knows.
     *  @param {State} state @param {number} ahead */
    wins(state, ahead) {
      const i = find(state);
      return over ? 0 : see(i, ahead);
    },
    /** The fewest penguins that can be left on the floe from here. @param {State} state */
    fewest: (state) => nodes[find(state)].fewest,
  };
}
