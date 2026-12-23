/**
 * @file Everybody who comes to live in Pip's colony, and which part of ten brings
 * each of them (docs/design.md section 8). Pure facts. The names are also those
 * of the files in render/guests/ and of the message keys. The list is from
 * general knowledge; packages K1 to K3 look every species up and correct theirs.
 */

/** @typedef {{ name: string, part: number }} GuestFact */

/** In the order of the parts that bring them. */
export const GUESTS = Object.freeze([
  'gentoo', 'rockhopper', 'adelie', 'king', 'little',
  'macaroni', 'chinstrap', 'african', 'seaElephant', 'humboldt',
  'magellanic', 'royal', 'yellowEyed', 'fiordland', 'snares',
  'erectCrested', 'galapagos', 'northernRockhopper', 'chicks', 'emperor',
].map((name, index) => Object.freeze({ name, part: index + 1 })));

/** The guest that a finished part brings to the colony.
 *  @param {number} part from 1 @returns {GuestFact | null} */
export function guestOfPart(part) {
  return GUESTS.find((guest) => guest.part === part) ?? null;
}
