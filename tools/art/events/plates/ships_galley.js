'use strict';
// The Ship's Galley (Icebound Fleet): a ship's galley gone to ice: the stove cold, kettles frozen to it, barrels and
// sacks of stores sealed in a block of clear ice along the wall; a bottle of the captain's rum on the shelf, frozen too.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('ships_galley', { room: 'fleet_hold', crop: { cx: 0.5, zoom: 1.5, cy: 0.5, dim: 0.45 }, light: '#c8dce8' });
  // the galley: low beams, planked walls
  C.raw(`<rect x="0" y="0" width="1200" height="1080" fill="#2a1e14" opacity="0.85"/>`);
  for (let y = 0; y < 900; y += 60) C.raw(`<path d="M0,${y}L1200,${y + 4}" stroke="#120c08" stroke-width="3"/>`);
  for (const x of [0, 300, 900]) C.cel(poly([[x, 0], [x + 1200, 0], [x + 1200, 50], [x, 50]]), '#3a2a1c', { w: 5 });
  C.floor(880, '#1a120c');
  // the stores sealed in ice: barrels and sacks behind a slab of clear blue ice along the right wall
  const barrel = (x, y, r) => { const b = [[x - r, y - r * 1.3], [x + r, y - r * 1.3], [x + r * 1.15, y], [x + r, y + r * 1.3], [x - r, y + r * 1.3], [x - r * 1.15, y]];
    C.cel(smooth(b, true, 0.45), '#6a4a2c', { w: 5, shadow: F.crescent(b, r * 0.6, undefined, 0.45), rim: [-3, -3] });
    for (let i = 1; i < 5; i++) { const xx = x - r + i * r * 0.4; C.raw(`<path d="M${f(xx)},${f(y - r * 1.28)}Q${f(xx + (xx - x) * 0.15)},${y} ${f(xx)},${f(y + r * 1.28)}" stroke="#2a1a0e" stroke-width="3" fill="none"/>`); }
    for (const dy of [-0.85, 0.85]) C.raw(`<path d="M${f(x - r * 1.08)},${f(y + dy * r)}Q${x},${f(y + dy * r + 10)} ${f(x + r * 1.08)},${f(y + dy * r)}" stroke="${INK}" stroke-width="12" fill="none"/><path d="M${f(x - r * 1.08)},${f(y + dy * r)}Q${x},${f(y + dy * r + 10)} ${f(x + r * 1.08)},${f(y + dy * r)}" stroke="#4a4642" stroke-width="6" fill="none"/>`); };
  for (const [x, y] of [[700, 770], [860, 780], [1030, 760], [780, 560]]) barrel(x, y, 70);
  // a sack tied at the neck, a cheese wheel, a ham hung from a hook
  const sk = [[560, 880], [570, 720], [600, 680], [640, 690], [660, 720], [670, 880]]; C.cel(smooth(sk, true, 0.5), '#a89a7a', { w: 5, shadow: F.crescent(sk, 30) }); C.line('M592,700q20,10 44,0', { w: 6, col: '#5a4a30' });
  C.raw(`<ellipse cx="960" cy="590" rx="80" ry="26" fill="#c8a050" stroke="${INK}" stroke-width="5"/><path d="M880,590L880,640Q960,670 1040,640L1040,590" fill="#b88a40" stroke="${INK}" stroke-width="5"/>`);
  C.raw(`<path d="M1110,400L1110,460" stroke="${INK}" stroke-width="6"/>`); const hm = [[1080, 470], [1140, 466], [1160, 560], [1120, 640], [1090, 600], [1070, 540]]; C.cel(smooth(hm, true, 0.6), '#8a4a3a', { w: 5, shadow: F.crescent(hm, 20) });
  const icb = [[520, 910], [540, 700], [510, 560], [560, 430], [640, 380], [760, 410], [860, 360], [980, 400], [1080, 350], [1210, 380], [1210, 910]];
  T.iceOver(C, smooth(icb, true, 0.5), { op: 0.3, col: '#a8d0e4' });
  for (let i = 0; i < 30; i++) C.raw(`<circle cx="${f(560 + C.r() * 620)}" cy="${f(420 + C.r() * 460)}" r="${f(2 + C.r() * 5)}" fill="none" stroke="#f0f8fc" stroke-width="1.8" opacity="0.7"/>`);
  C.raw(`<path d="${smooth(icb.slice(0, 10), false, 0.5)}" stroke="#f0f8fc" stroke-width="8" fill="none" opacity="0.7" transform="translate(4 6)"/>`);
  for (let i = 0; i < 12; i++) C.raw(`<path d="M${f(580 + C.r() * 600)},${f(440 + C.r() * 440)}l${f(40 + C.r() * 80)},${f((C.r() - 0.5) * 60)}" stroke="#f0f8fc" stroke-width="2.5" opacity="0.7"/>`);
  // the stove on the left: a squat iron box, a kettle frozen to its top, icicles off it
  T.boxAt(C, [[100, 560], [420, 560], [420, 880], [100, 880]], [50, -30], { col: '#2a2826', top: '#3a3836', side: '#1a1816', grain: false });
  C.raw(`<rect x="160" y="640" width="200" height="120" fill="#0a0a0a" stroke="${INK}" stroke-width="5"/>`);
  C.cel(smooth([[200, 560], [190, 480], [250, 440], [330, 450], [350, 500], [340, 560]], true, 0.5), '#3a3836', { w: 5, rim: [-3, -3] });
  C.raw(`<path d="M340,490l60,-30" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M340,490l60,-30" stroke="#3a3836" stroke-width="9" stroke-linecap="round"/>`);
  for (let i = 0; i < 9; i++) C.raw(`<path d="M${110 + i * 36},560l6,${14 + ((i * 7) % 5) * 14}l6,-${14 + ((i * 7) % 5) * 14}Z" fill="#e0f0f8" stroke="${INK}" stroke-width="2.5"/>`);
  // the shelf with the captain's rum, frosted over
  C.cel(poly([[80, 300], [480, 296], [480, 320], [80, 324]]), '#4a3424', { w: 5 });
  C.cel(smooth([[300, 296], [300, 210], [314, 180], [314, 140], [336, 140], [336, 180], [350, 210], [350, 296]], true, 0.3), '#3a2a18', { w: 5, rim: [-3, -3], rimCol: '#e0f0f8' });
  C.raw(`<path d="M304,290L304,214" stroke="#e8f4fa" stroke-width="4" opacity="0.7"/>`);
  for (const x of [140, 200]) C.cel(T.box([x, 270], 24, 26), '#5a5450', { w: 4.5 });
  C.safe('stores', 860, 660);
  return C.svg();
};
