/**
 * @file From one level to the next in Penguins: a flurry of snow blows over the screen from
 * the side, and blows on to show the new floe. The engine keeps the timing
 * (`pips-engine/feel/passage.js`); this is only the picture.
 */
import { rise, settle, smooth } from 'pips-engine/feel/ease.js';
import { seeded } from 'pips-engine/world/random.js';

const COVER = 0.34;
const LEAVE = 0.42;

/** Small round flakes, and larger ones with six arms. */
function flakesFor(/** @type {number} */ width, /** @type {number} */ height) {
  const chance = seeded(11);
  const count = Math.round(Math.min(170, 90 * Math.sqrt((width * height) / 250_000)));
  return Array.from({ length: count }, (_, i) => {
    const star = i < count * 0.22;
    return { star, x: chance(), y: chance(), size: star ? 9 + chance() * 9 : 2 + chance() * chance() * 6, pace: 0.7 + chance() * 0.7, phase: chance() * 6.28 };
  });
}

/** One flake with six arms, each with two twigs, blue round white so that it shows on the snow. */
function star(/** @type {CanvasRenderingContext2D} */ ctx, /** @type {number} */ size) {
  const m = size * 0.6;
  ctx.beginPath();
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3;
    const x = Math.cos(a) * m;
    const y = Math.sin(a) * m;
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * size, Math.sin(a) * size);
    for (const bend of [0.8, -0.8]) {
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a + bend) * size * 0.35, y + Math.sin(a + bend) * size * 0.35);
    }
  }
  ctx.lineWidth = 4.6;
  ctx.strokeStyle = 'rgba(47,128,170,0.55)';
  ctx.stroke();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
}

/** @type {import('pips-engine/feel/passage.js').Look} */
export const LOOK = {
  cover: COVER,
  leave: LEAVE,
  colour: '#bfe4f6',
  scene(ctx, width, height) {
    const flakes = flakesFor(width, height);
    const slant = Math.min(110, height * 0.135);
    const gradient = (/** @type {string} */ top, /** @type {string} */ bottom) => {
      const g = ctx.createLinearGradient(0, 0, 0, height);
      g.addColorStop(0, top);
      g.addColorStop(1, bottom);
      return g;
    };
    const near = gradient('#e9f8fe', '#c3e6f7');
    const far = gradient('#b4dff4', '#7fc3e6');
    /** A sheet of snow with one soft, slanted edge at `x`; it lies to the right of it (1) or the left (-1). */
    const sheet = (/** @type {number} */ x, /** @type {CanvasGradient} */ fill, /** @type {1|-1} */ side) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(x + slant, -10);
      for (let i = 0; i <= 40; i++) {
        const k = i / 40;
        ctx.lineTo(x + slant * (1 - k) + Math.sin(k * 17) * 9 + Math.sin(k * 41 + 1) * 5, k * (height + 20) - 10);
      }
      ctx.lineTo(x + side * (width + 2000), height + 10);
      ctx.lineTo(x + side * (width + 2000), -10);
      ctx.closePath();
      ctx.fill();
    };
    // Where the edge starts, right of the screen, and where it has left it on the left.
    const right = width + 24;
    const left = -(slant + 40);
    return (phase, seconds) => {
      const into = phase === 'in';
      if (into) {
        sheet(right + (left - right) * settle(seconds / 0.3), near, 1);
        sheet(right + (left - right) * settle((seconds - 0.04) / 0.3), far, 1);
      } else {
        sheet(right + (left - right) * rise((seconds - 0.03) / 0.39), near, -1);
        sheet(right + (left - right) * rise(seconds / 0.4), far, -1);
      }
      const t = into ? seconds : COVER + seconds;
      ctx.globalAlpha = into ? smooth((seconds / COVER) * 1.6) : 1 - smooth((seconds / LEAVE - 0.5) / 0.5);
      ctx.lineCap = 'round';
      ctx.fillStyle = '#ffffff';
      for (const flake of flakes) {
        const run = (flake.x + t * 1.6 * flake.pace) % 1;
        const x = width + 40 - run * (width + 80);
        const y = ((flake.y * height + t * 130 * flake.pace + Math.sin(t * 6 + flake.phase) * 10) % (height + 40)) - 20;
        ctx.save();
        ctx.translate(x, y);
        if (flake.star) {
          ctx.rotate(flake.phase + t * 2.5 * flake.pace);
          star(ctx, flake.size);
        } else {
          ctx.beginPath();
          ctx.ellipse(0, 0, flake.size * 1.5, flake.size, 0.3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    };
  },
};
