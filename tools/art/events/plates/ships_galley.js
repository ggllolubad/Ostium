'use strict';
// The Ship's Galley (Icebound Fleet): a ship's galley gone to ice: the stove cold, kettles frozen to it, barrels and
// sacks of stores sealed in a block of clear ice along the wall; a bottle of the captain's rum on the shelf, frozen too.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('ships_galley', { room: 'fleet_hold', crop: { cx: 0.5, zoom: 1.5, cy: 0.5, dim: 0.45 }, light: '#c8dce8' });
  // the galley: low beams, planked walls
  C.raw(`<rect x="0" y="0" width="1200" height="1080" fill="#2a1e14" opacity="0.85"/>`);
  for (let y = 0; y < 900; y += 60) C.raw(`<path d="M0,${y}L1200,${y + 4}" stroke="#120c08" stroke-width="3"/>`);
  for (const x of [0, 300, 900]) C.cel(poly([[x, 0], [x + 1200, 0], [x + 1200, 50], [x, 50]]), '#3a2a1c', { w: 5 });
  C.floor(880, '#1a120c');
  // the stores sealed in ice: barrels and sacks behind a slab of clear blue ice along the right wall
  const keg = (x, y, r) => C.cel(`M${x - r},${y - r * 1.3}L${x + r},${y - r * 1.3}L${x + r * 1.08},${y}L${x + r},${y + r * 1.3}L${x - r},${y + r * 1.3}L${x - r * 1.08},${y}Z`, '#5a4028', { w: 5, rim: [-3, -3] });
  for (const [x, y] of [[700, 760], [860, 760], [1020, 760], [780, 560], [940, 560]]) keg(x, y, 70);
  for (const [x, y] of [[620, 600], [1100, 560]]) C.cel(smooth([[x - 60, y + 80], [x - 66, y - 20], [x - 30, y - 70], [x + 30, y - 70], [x + 60, y - 10], [x + 60, y + 80]], true, 0.5), '#a89a7a', { w: 5 });
  T.iceOver(C, poly([[560, 420], [1210, 400], [1210, 900], [560, 900]]), { op: 0.5, col: '#a8d0e4' });
  for (let i = 0; i < 12; i++) C.raw(`<path d="M${f(580 + C.r() * 600)},${f(440 + C.r() * 440)}l${f(40 + C.r() * 80)},${f((C.r() - 0.5) * 60)}" stroke="#f0f8fc" stroke-width="2.5" opacity="0.7"/>`);
  // the stove on the left: a squat iron box, a kettle frozen to its top, icicles off it
  T.boxAt(C, [[100, 560], [420, 560], [420, 880], [100, 880]], [50, -30], { col: '#2a2826', top: '#3a3836', side: '#1a1816', grain: false });
  C.raw(`<rect x="160" y="640" width="200" height="120" fill="#0a0a0a" stroke="${INK}" stroke-width="5"/>`);
  C.cel(smooth([[200, 560], [190, 480], [250, 440], [330, 450], [350, 500], [340, 560]], true, 0.5), '#3a3836', { w: 5, rim: [-3, -3] });
  C.raw(`<path d="M340,490l60,-30" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M340,490l60,-30" stroke="#3a3836" stroke-width="9" stroke-linecap="round"/>`);
  for (let i = 0; i < 9; i++) C.raw(`<path d="M${110 + i * 36},560l6,${30 + (i % 3) * 18}l6,-${30 + (i % 3) * 18}Z" fill="#e0f0f8" stroke="${INK}" stroke-width="2.5"/>`);
  // the shelf with the captain's rum, frosted over
  C.cel(poly([[80, 300], [480, 296], [480, 320], [80, 324]]), '#4a3424', { w: 5 });
  C.cel(smooth([[300, 296], [300, 210], [314, 180], [314, 140], [336, 140], [336, 180], [350, 210], [350, 296]], true, 0.3), '#3a2a18', { w: 5, rim: [-3, -3], rimCol: '#e0f0f8' });
  C.raw(`<path d="M304,290L304,214" stroke="#e8f4fa" stroke-width="4" opacity="0.7"/>`);
  for (const x of [140, 200]) C.cel(T.box([x, 270], 24, 26), '#5a5450', { w: 4.5 });
  C.safe('stores', 860, 660);
  return C.svg();
};
