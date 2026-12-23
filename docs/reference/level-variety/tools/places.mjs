// The 200 places: which ideas, how large, how full, and how hard. PLAIN=1: the control, without any idea.
export const PLACES = ['floe', 'floe', 'slide', 'slide', 'slide', 'crystal', 'crystal', 'crystal', 'bay', 'bay', 'bay', 'aurora', 'aurora', 'aurora', 'aurora', 'storm', 'storm', 'party', 'party', 'party'];
export const ROLES = ['show', 'use', 'twist', 'choice', 'breather', 'think', 'think', 'think', 'peak', 'feast'];
// For each part the ideas of its ten levels. '-' is none.
const T = {
  2: 'pip|pip|pip|pip|pip|pip|pip|pip|pip|pip',
  3: 'snow|snow|snow|snow|snow|snow+pip|snow|snow+pip|snow+pip|snow',
  4: 'block|block|block+snow|block|block|block+pip|block+snow|block+pip|block+snow|block',
  5: 'pip+snow|block+snow|pip+block|pip+snow|-|block+snow|pip|snow+pip|pip+block|block+snow',
  6: 'frozen|frozen|frozen+snow|frozen+pip|frozen|frozen+pip|frozen+snow|pip+snow|frozen+pip|frozen',
  7: 'four|four|four|four+frozen|four|four|four+snow|four+pip|four+snow|four',
  8: 'four+pip|frozen+block|four+snow|pip+snow|frozen+snow|four+pip|block+snow|frozen+pip|four+pip|four+frozen',
  9: 'elephant|elephant|elephant|elephant+snow|elephant+frozen|elephant+pip|elephant|elephant+four|elephant+pip|elephant',
  10: 'hole|hole|hole|hole+snow|hole+frozen|hole+block|hole|hole+four|hole+snow|hole',
  11: 'elephant+pip|hole+frozen|elephant+four|hole+snow|pip|hole+four|elephant+snow|hole+block|elephant+pip|hole+block',
  12: 'rainbow|rainbow|rainbow|rainbow+snow|rainbow+frozen|rainbow+pip|rainbow|rainbow+elephant|rainbow+hole|rainbow',
  13: 'rainbow+four|elephant+snow|rainbow+block|hole+frozen|rainbow+snow|rainbow+four|hole+four|rainbow+pip|rainbow+elephant|rainbow+frozen',
  14: 'basket|basket|basket|basket+snow|basket+frozen|basket+pip|basket|basket+rainbow|basket+pip|basket',
  15: 'basket+pip|rainbow+four|basket+block|hole+snow|basket+snow|basket+rainbow|elephant+pip|basket+hole|rainbow+hole|basket+frozen',
  16: 'floes|floes|floes|floes+snow|floes+frozen|floes+pip|floes|floes+rainbow|floes+pip|floes',
  17: 'floes+snow|four+snow|floes+rainbow|basket+pip|floes+frozen|floes+block|hole+four|elephant+four|floes+rainbow|floes+snow',
  18: 'pip+snow|hole+frozen|elephant+snow|rainbow+block|basket+frozen|four+elephant|basket+hole|floes+pip|rainbow+pip|block+four',
  19: 'rainbow+four|basket+snow|hole+block|pip+elephant|four+frozen|floes+rainbow|hole+snow|basket+pip|elephant+rainbow|snow+pip+frozen',
  20: 'floes+block|elephant+frozen|four+snow|hole+rainbow|pip+block|basket+rainbow|pip+elephant|floes+rainbow|hole+pip|rainbow+four+snow',
};
const lerp = (a, b, k) => a + (b - a) * k;
export function place(id, plain = false) {
  const part = Math.ceil(id / 10); const n = (id - 1) % 10; const k = (part - 2) / 18; const ideas = (T[part]?.split('|')[n] ?? '-').split('+').filter((v) => v !== '-');
  const R = {
    show: { len: [2, 3], see1: [1, 1], clean: true, full: [0.4, 0.5] }, use: { len: [2, 4], see1: [0.75, 1], full: [0.45, 0.6] }, twist: { len: [2, 4], see1: [0.75, 1], full: [0.45, 0.62] },
    choice: { len: [3, 5], see1: [0.5, 0.75], wrong: true, full: [0.45, 0.62] }, breather: { len: [1, 3], see1: [0.8, 1], chain: 2, full: [0.45, 0.75] },
    think: { len: [3, 5], see1: [lerp(0.4, 0.33, k), lerp(0.67, 0.55, k)], wrong: true, full: [0.55, 0.72] }, peak: { len: [3, 6], see1: [lerp(0.22, 0.12, k), lerp(0.45, 0.35, k)], see2: [0.5, 1], wrong: true, full: [0.55, 0.77] },
    feast: { len: [2, 5], see1: [0.6, 1], chain: 2, full: [0.65, 0.77] } }[ROLES[n]];
  const dead = { show: 0.2, use: 0.45, twist: 0.45, breather: 0.35, feast: 0.45 }[ROLES[n]] ?? 0.6;
  return { id, part, n: n + 1, place: PLACES[part - 1], role: ROLES[n], ideas: plain ? [] : ideas, dead, ...R };
}
