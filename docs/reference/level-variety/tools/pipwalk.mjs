import fs from 'node:fs'; import { moves, won } from '../../rules/rules.mjs'; import { place } from './places.mjs';
const stay = (s) => { const seen = new Set(); const go = (t) => { const k = t.c.join(); if (seen.has(k)) return false; seen.add(k); if (won(t)) return true; return moves(t).filter((m) => m.pip === s.pip).some((m) => go({ ...m.s, pip: s.pip })); }; return go(s); };
const L = JSON.parse(fs.readFileSync('pool200.json')).filter((v) => v.s.pip); console.log('with Pip', L.length, 'can be won without walking', L.filter((v) => stay(v.s)).map((v) => v.id + place(v.id).role).join(' '));
