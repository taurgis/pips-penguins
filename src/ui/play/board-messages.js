/** What the buttons over the board are called, for switches and screen readers: where a place is, what
 *  is there, and what a press did. Short, and with colons, so that no verb has to agree with anybody.
 *  Dutch and English are here, the other languages in the files beside this one. */
import asia from './board-messages-asia.js';
import middle from './board-messages-middle.js';
import west from './board-messages-west.js';

export default {
  nl: {
    board: 'IJsschots', stop: '{where}: {what}', where: 'Rij {row}, kolom {col}', list: ', ', join: '. ',
    floeLeft: 'Linkerschots', floeRight: 'Rechterschots',
    hat: {
      bobble: 'pinguïn met rode muts', party: 'pinguïn met geel feesthoedje', muffs: 'pinguïn met blauwe oorwarmers',
      top: 'pinguïn met groene hoge hoed', rainbow: 'pinguïn met regenbooghoed',
    },
    empty: 'leeg', snow: 'verse sneeuw', frozen: 'bevroren', picked: 'gekozen', elephant: 'zeeolifant',
    basket: 'vismand', goalLeft: 'hoort links', goalRight: 'hoort rechts', block: 'ijsblok', hole: 'wak',
    pipLeft: 'Pip: loop naar links', pipRight: 'Pip: loop naar rechts',
    chose: 'Gekozen: {what}. Kies het vakje ernaast.', pipNowLeft: 'Pip staat nu links.', pipNowRight: 'Pip staat nu rechts.',
    dived: 'In het water: {who}', thawed: 'Ontdooid: {n}', left: 'Nog op het ijs: {n}',
    tip: {
      left: 'de schots zakt links', right: 'de schots zakt rechts', front: 'de schots zakt voor',
      back: 'de schots zakt achter', level: 'de schots blijft recht',
    },
  },
  en: {
    board: 'Ice floe', stop: '{where}: {what}', where: 'Row {row}, column {col}', list: ', ', join: '. ',
    floeLeft: 'Left floe', floeRight: 'Right floe',
    hat: {
      bobble: 'penguin with a red bobble hat', party: 'penguin with a yellow party hat', muffs: 'penguin with blue earmuffs',
      top: 'penguin with a green top hat', rainbow: 'penguin with a rainbow hat',
    },
    empty: 'empty', snow: 'fresh snow', frozen: 'frozen', picked: 'picked', elephant: 'sea elephant',
    basket: 'fish basket', goalLeft: 'belongs on the left', goalRight: 'belongs on the right', block: 'ice block', hole: 'hole',
    pipLeft: 'Pip: walk to the left', pipRight: 'Pip: walk to the right',
    chose: 'Picked: {what}. Choose the spot beside.', pipNowLeft: 'Pip is on the left now.', pipNowRight: 'Pip is on the right now.',
    dived: 'In the water: {who}', thawed: 'Thawed: {n}', left: 'Still on the ice: {n}',
    tip: {
      left: 'the floe sinks on the left', right: 'the floe sinks on the right', front: 'the floe sinks at the front',
      back: 'the floe sinks at the back', level: 'the floe stays level',
    },
  },
  ...west,
  ...middle,
  ...asia,
};
