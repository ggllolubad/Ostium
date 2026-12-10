'use strict';
// The Grafting Bench (Blighted Garden): a potting bench with the grafting knives laid out in order of size, twine and
// clay pots; beside it a row of saplings, each bound at the graft to something that was not a plant: a finger, an ear,
// a hank of hair.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('garden_grafting_bench', { room: 'garden_hedge', crop: { cx: 0.5, zoom: 1.4, cy: 0.5, dim: 0.62 }, light: '#f0e6c8' });
  C.raw(`<path d="M-10,700L1210,690L1210,1090L-10,1090Z" fill="#2e2c22" stroke="${INK}" stroke-width="4"/>`);
  // the bench: a long top in perspective on four legs, a shelf below with stacked pots
  const top = [[90, 560], [800, 540], [900, 610], [40, 640]];
  for (const [x, y] of [[80, 640], [860, 612], [130, 566], [780, 548]]) C.cel(poly([[x - 12, y], [x + 12, y], [x + 14, y + 340 - (y - 548)], [x - 10, y + 340 - (y - 548)]]), '#4a3624', { w: 5 });
  C.cel(poly([[60, 860], [880, 830], [880, 856], [60, 888]]), '#4a3624', { w: 5 });
  for (const [x, y, s] of [[200, 860, 1], [280, 856, 0.9], [240, 820, 0.8]]) C.cel(poly([[x - 40 * s, y - 70 * s], [x + 40 * s, y - 70 * s], [x + 30 * s, y], [x - 30 * s, y]]), '#8a5a3a', { w: 4.5, rim: [-3, -3] });
  C.cel(poly([top[3], top[2], [top[2][0], top[2][1] + 26], [top[3][0], top[3][1] + 26]]), '#3a2a1c', { w: 5 });
  C.cel(poly(top), '#6a5038', { w: 6, rim: [-3, -3] });
  for (let i = 0; i < 5; i++) C.raw(`<path d="M${90 + i * 4},${570 + i * 16}L${810 + i * 18},${552 + i * 13}" stroke="#2a1c10" stroke-width="2" opacity="0.6"/>`);
  // the knives in order of size, a ball of twine, a pot
  for (let i = 0; i < 6; i++) { const x = 180 + i * 80, y = 600 - i * 3, l = 60 + i * 14;
    C.raw(`<path d="M${x},${y}l${-10},${-l * 0.4}" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M${x},${y}l${-10},${-l * 0.4}" stroke="#5a3e26" stroke-width="7" stroke-linecap="round"/><path d="M${x - 10},${y - l * 0.4}q${-6},${-l * 0.35} ${-4},${-l * 0.6}q${10},${l * 0.25} ${6},${l * 0.6}Z" fill="#a8acb0" stroke="${INK}" stroke-width="3"/>`); }
  C.cel(`M640,580a34,30 0 1,0 68,0a34,30 0 1,0 -68,0Z`, '#a89068', { w: 5 });
  for (let i = 0; i < 4; i++) C.raw(`<path d="M${646 + i * 6},${560 + i * 8}q30,10 54,-4" stroke="#6a5438" stroke-width="2" fill="none"/>`);
  C.raw(`<path d="M708,590q40,20 80,10" stroke="#a89068" stroke-width="3" fill="none"/>`);
  // the saplings in their pots, in a row to the right; each with its graft bound in twine
  const sap = (x, y, s, graft) => {
    C.cel(poly([[x - 46 * s, y - 90 * s], [x + 46 * s, y - 90 * s], [x + 34 * s, y], [x - 34 * s, y]]), '#8a5a3a', { w: 5, shadow: T.shR([x + 10 * s, y - 90 * s]), rim: [-3, -3] });
    C.raw(`<ellipse cx="${x}" cy="${f(y - 90 * s)}" rx="${f(46 * s)}" ry="${f(10 * s)}" fill="#2a1e12" stroke="${INK}" stroke-width="4"/>`);
    const g = [x, y - 250 * s];
    C.raw(`<path d="M${x},${f(y - 92 * s)}L${x + 4 * s},${f(g[1])}" stroke="${INK}" stroke-width="${f(14 * s)}"/><path d="M${x},${f(y - 92 * s)}L${x + 4 * s},${f(g[1])}" stroke="#5a4a30" stroke-width="${f(8 * s)}"/>`);
    for (const [a, l] of [[-2.2, 90], [-0.8, 110], [-1.6, 130]]) { const e = [g[0] + Math.cos(a) * l * s, g[1] - 30 * s + Math.sin(a) * l * s];
      C.raw(`<path d="M${f(g[0])},${f(g[1] - 30 * s)}L${f(e[0])},${f(e[1])}" stroke="${INK}" stroke-width="${f(8 * s)}"/><path d="M${f(g[0])},${f(g[1] - 30 * s)}L${f(e[0])},${f(e[1])}" stroke="#5a4a30" stroke-width="${f(4 * s)}"/><ellipse cx="${f(e[0])}" cy="${f(e[1])}" rx="${f(12 * s)}" ry="${f(6 * s)}" fill="#7a8a50" stroke="${INK}" stroke-width="2" transform="rotate(${f(a * 57)} ${f(e[0])} ${f(e[1])})"/>`); }
    // the graft: the thing bound to the stem
    if (graft === 'finger') { C.cel(require('../plate').capsule([g[0] + 6 * s, g[1] + 10 * s], [g[0] + 40 * s, g[1] + 70 * s], 11 * s, 9 * s), '#c8a490', { w: 4 }); C.raw(`<ellipse cx="${f(g[0] + 40 * s)}" cy="${f(g[1] + 72 * s)}" rx="${f(6 * s)}" ry="${f(5 * s)}" fill="#e8d8c8" stroke="${INK}" stroke-width="2"/>`); }
    if (graft === 'ear') C.cel(smooth([[g[0] + 8 * s, g[1] - 10 * s], [g[0] + 40 * s, g[1] - 20 * s], [g[0] + 50 * s, g[1] + 20 * s], [g[0] + 34 * s, g[1] + 54 * s], [g[0] + 14 * s, g[1] + 40 * s], [g[0] + 24 * s, g[1] + 14 * s]], true, 0.7), '#c8a490', { w: 4.5, shadow: smooth([[g[0] + 24 * s, g[1] - 4 * s], [g[0] + 38 * s, g[1] + 10 * s], [g[0] + 30 * s, g[1] + 34 * s], [g[0] + 22 * s, g[1] + 20 * s]], true, 0.7) });
    if (graft === 'hair') for (let i = 0; i < 9; i++) C.raw(`<path d="M${f(g[0] + 6 * s)},${f(g[1])}q${f((20 + i * 6) * s)},${f(20 * s)} ${f((14 + i * 5) * s)},${f((80 + i * 6) * s)}" stroke="#3a2a1a" stroke-width="${f(3 * s)}" fill="none"/>`);
    C.raw(`<path d="M${f(g[0] - 12 * s)},${f(g[1] - 8 * s)}l${f(28 * s)},${f(8 * s)}M${f(g[0] - 12 * s)},${f(g[1] + 4 * s)}l${f(28 * s)},${f(8 * s)}M${f(g[0] - 12 * s)},${f(g[1] + 16 * s)}l${f(28 * s)},${f(8 * s)}" stroke="#d8c890" stroke-width="${f(4 * s)}"/>`);
  };
  sap(1040, 1050, 1.6, 'finger'); sap(780, 1000, 1.45, 'ear'); sap(560, 1060, 1.3, 'hair');
  C.safe('ear', 800, 640);
  return C.svg();
};
