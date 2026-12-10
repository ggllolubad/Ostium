'use strict';
// The Grafting Bench (Blighted Garden): "A potting bench with the knives laid out in order of size. Beside it stands a
// row of saplings, each grafted with something that was not a plant." Close on the bench top: a leather roll with the
// grafting knives laid out from smallest to largest, a ball of twine; at the right a row of clay pots, each sapling cut
// and bound with twine at its graft, and growing from the graft a finger, an ear, a hank of hair.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('garden_grafting_bench', { room: 'garden_hedge', crop: { cx: 0.5, zoom: 1.4, cy: 0.5, dim: 0.55 }, light: '#f0e6c8' });
  const cel = (pts, col, k, t = 0.6, o = {}) => C.cel(smooth(pts, true, t), col, Object.assign({ w: 5.5, shadow: F.crescent(pts, k, undefined, t), hatch: 0.25, rim: [-4, -4], rimW: 5 }, o));
  // the bench top, close, filling the lower half, its boards running away from us
  const top = [[-10, 620], [1210, 590], [1210, 1090], [-10, 1090]];
  C.raw(`<path d="${poly(top)}" fill="#5a4430" stroke="${INK}" stroke-width="6"/><path d="M-10,620L1210,590L1210,616L-10,648Z" fill="#7a5c40"/>`);
  for (let i = 1; i < 7; i++) C.raw(`<path d="M-10,${620 + i * 70}L1210,${590 + i * 76}" stroke="#2a1e12" stroke-width="4"/>`);
  for (let i = 0; i < 30; i++) C.raw(`<path d="M${f(C.r() * 1200)},${f(640 + C.r() * 430)}l${f(40 + C.r() * 80)},${f(-2)}" stroke="#3a2a1a" stroke-width="2" opacity="0.6"/>`);
  // soil spilled on the boards
  for (let i = 0; i < 40; i++) C.raw(`<ellipse cx="${f(620 + C.r() * 500)}" cy="${f(660 + C.r() * 120)}" rx="${f(3 + C.r() * 8)}" ry="${f(2 + C.r() * 3)}" fill="#2a2016"/>`);
  // the knife roll, open: a strip of leather with the knives laid in order of size, blades up the frame
  const roll = [[60, 1000], [560, 980], [600, 700], [110, 690]];
  cel(roll, '#6a4428', 18, 0.3);
  for (let i = 0; i < 6; i++) { const x = 130 + i * 76, L = 90 + i * 30, bw = 22 + i * 4, hl = 110, y0 = 960;
    // the handle: turned wood with a brass collar; the blade: a tapering steel with a hooked tip on the budding knives
    cel([[x - 14, y0], [x - 16, y0 - hl], [x + 16, y0 - hl], [x + 14, y0]], '#3a2818', 8, 0.3);
    C.raw(`<rect x="${x - 17}" y="${y0 - hl - 12}" width="34" height="14" fill="#8a7a5a" stroke="${INK}" stroke-width="3"/>`);
    const tip = [x - bw * 0.9, y0 - hl - 12 - L], bl = [[x - bw / 2, y0 - hl - 12], [x + bw / 2, y0 - hl - 12], [x + bw / 2 + 2, y0 - hl - 12 - L * 0.6], [x + bw * 0.1, y0 - hl - 12 - L * 0.95], tip, [x - bw / 2 + 2, y0 - hl - 12 - L * 0.8]];
    C.cel(smooth(bl, true, 0.4), '#b8c0c4', { w: 4.5, shadow: poly([[x, y0 - hl - 400], [x + 40, y0 - hl - 400], [x + 40, y0], [x, y0]]), hatch: 0.1 });
    C.raw(`<path d="M${x - bw / 2 + 3},${y0 - hl - 16}L${x - bw / 2 + 3},${f(y0 - hl - 12 - L * 0.7)}" stroke="#eef2f4" stroke-width="2.5" opacity="0.8"/>`); }
  // the ball of twine, a loose end running to the pots
  C.raw(`<circle cx="640" cy="960" r="54" fill="#a8946a" stroke="${INK}" stroke-width="5"/>`);
  for (let i = 0; i < 6; i++) C.raw(`<path d="M${600 + i * 4},${920 + i * 14}q40,-10 80,6" stroke="#6a5a3a" stroke-width="3" fill="none"/>`);
  C.raw(`<path d="M690,940Q760,860 760,760" stroke="#a8946a" stroke-width="4" fill="none"/>`);
  // the saplings in their pots at the back right, each cut and bound at the graft
  const pot = (x, y, s) => { cel([[x - 56 * s, y - 120 * s], [x + 56 * s, y - 120 * s], [x + 42 * s, y], [x - 42 * s, y]], '#9a5a38', 16 * s, 0.3); C.raw(`<rect x="${f(x - 64 * s)}" y="${f(y - 134 * s)}" width="${f(128 * s)}" height="${f(24 * s)}" fill="#a8663e" stroke="${INK}" stroke-width="4"/><ellipse cx="${x}" cy="${f(y - 132 * s)}" rx="${f(56 * s)}" ry="${f(8 * s)}" fill="#2a2016"/>`); };
  const stem = (pts, w) => C.raw(`<path d="${smooth(pts, false, 0.7)}" stroke="${INK}" stroke-width="${w + 6}" fill="none" stroke-linecap="round"/><path d="${smooth(pts, false, 0.7)}" stroke="#6a5a3a" stroke-width="${w}" fill="none" stroke-linecap="round"/>`);
  const leaf = (p, a, s) => C.raw(`<path d="M${f(p[0])},${f(p[1])}q${f(Math.cos(a) * 30 * s - Math.sin(a) * 14 * s)},${f(Math.sin(a) * 30 * s + Math.cos(a) * 14 * s)} ${f(Math.cos(a) * 54 * s)},${f(Math.sin(a) * 54 * s)}q${f(-Math.cos(a) * 24 * s + Math.sin(a) * 14 * s)},${f(-Math.sin(a) * 24 * s - Math.cos(a) * 14 * s)} ${f(-Math.cos(a) * 54 * s)},${f(-Math.sin(a) * 54 * s)}Z" fill="#6a7a42" stroke="${INK}" stroke-width="3"/>`);
  const bind = (p, s) => { for (let i = 0; i < 4; i++) C.raw(`<path d="M${f(p[0] - 14 * s)},${f(p[1] - 10 * s + i * 7 * s)}l${f(28 * s)},${f(4 * s)}" stroke="${INK}" stroke-width="${f(6 * s)}"/><path d="M${f(p[0] - 14 * s)},${f(p[1] - 10 * s + i * 7 * s)}l${f(28 * s)},${f(4 * s)}" stroke="#c8b488" stroke-width="${f(3 * s)}"/>`); };
  const skin = '#c8a490';
  C.raw('<g transform="translate(820 760) scale(1.35) translate(-920 -720)">');
  // 1: a finger, growing out of the cut where a branch should be
  pot(760, 700, 0.9); stem([[760, 590], [756, 460], [770, 330], [760, 230]], 14); leaf([764, 300], -2.4, 0.8); leaf([762, 250], -0.6, 0.7);
  bind([757, 440], 1); { const a = [760, 434], b = [850, 380]; cel(F.limb(a, b, 16, 13, { bulge: 0.05 }), skin, 6, 0.7); C.raw(`<path d="M${b[0] - 6},${b[1] - 12}l16,-4l6,14l-14,6Z" fill="#e8d8c8" stroke="${INK}" stroke-width="3"/>`); C.line(`M${800},${404}q4,8 10,2`, { w: 2.5 }); }
  // 2: an ear, bound on at the graft like a bud
  pot(920, 720, 1.0); stem([[920, 600], [916, 470], [930, 340], [920, 210]], 15); leaf([922, 280], -2.6, 0.8); leaf([926, 230], -0.4, 0.8);
  bind([918, 450], 1.05); { C.raw('<path d="M920,446L936,446" stroke="#c8a490" stroke-width="14"/>'); const e = [[926, 404], [970, 384], [994, 424], [986, 474], [956, 500], [934, 480], [950, 450], [936, 430]]; cel(e, skin, 10, 0.8); C.line('M950,414q24,4 22,40q-6,18 -20,8', { w: 3 }); }
  // 3: a hank of long dark hair, hanging from the graft
  pot(1090, 740, 0.95); stem([[1090, 626], [1086, 500], [1100, 380], [1092, 270]], 14); leaf([1094, 330], -2.3, 0.75); leaf([1096, 290], -0.7, 0.75);
  bind([1088, 480], 1); for (let i = 0; i < 10; i++) C.raw(`<path d="M${1088 + (i - 5) * 3},${484}q${f(10 + (i - 5) * 4)},60 ${f(-4 + (i - 5) * 6)},${f(150 + (i % 3) * 20)}" stroke="#2a1a10" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  C.raw('</g>');
  C.safe('ear', 970, 300);
  return C.svg();
};
