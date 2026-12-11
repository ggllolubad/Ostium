'use strict';
// The Hag's Kettle (Rotmire): a black kettle bubbling over a little fire on the porch of a stilt hut, steam rolling off
// it, the porch boards slick; the hut's door ajar and dark, the hag away; bunches of drying herbs and bones hung from
// the eaves.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('hag_kettle', { room: 'mire_hut', crop: { cx: 0.28, zoom: 1.5, cy: 0.42, dim: 0.45 }, light: '#ffb060' });
  // seen from out on the bog: the whole porch and hut raised on stilts, a little to the right
  C.raw('<g transform="translate(250 30) scale(0.7)">');
  // the hut's front wall and its dark doorway, the eaves overhead
  C.cel(poly([[-10, 100], [1210, 100], [1210, 760], [-10, 760]]), '#4a4234', { w: 0, hatch: 0.2 });
  for (let x = 0; x < 1210; x += 70) C.raw(`<path d="M${x},100L${x + 4},760" stroke="#1a160e" stroke-width="4"/>`);
  C.raw(`<path d="M760,220L1000,220L1000,760L760,760Z" fill="#060504" stroke="${INK}" stroke-width="8"/><path d="M1000,220L1080,250L1080,760L1000,760Z" fill="#3a3024" stroke="${INK}" stroke-width="6"/>`);
  C.cel(poly([[-10, 40], [1210, 40], [1210, 130], [-10, 150]]), '#3a3428', { w: 6, rim: [-3, 4] });
  // bunches hung from the eaves: herbs, a string of small bones
  for (const [x, l, col] of [[160, 160, '#5a6a3a'], [300, 120, '#6a5a3a'], [460, 180, '#4a5a30']]) { C.raw(`<path d="M${x},140L${x},${150 + l * 0.3}" stroke="${INK}" stroke-width="3"/>`); C.cel(smooth([[x - 26, 150 + l * 0.3], [x + 26, 150 + l * 0.3], [x + 12, 150 + l], [x - 12, 150 + l]], true, 0.5), col, { w: 4 }); }
  for (let i = 0; i < 6; i++) C.raw(`<path d="M600,${150 + i * 26}l0,18" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M600,${150 + i * 26}l0,18" stroke="#d8ccb0" stroke-width="5" stroke-linecap="round"/>`);
  // the porch boards
  C.raw(`<path d="M-10,760L1210,760L1210,1090L-10,1090Z" fill="#3a2e22" stroke="${INK}" stroke-width="5"/>`);
  for (let i = 0; i < 6; i++) C.raw(`<path d="M-10,${790 + i * 52}L1210,${786 + i * 54}" stroke="#1a120a" stroke-width="3"/>`);
  // her chair by the door, empty, a shawl left over its back: she is away
  { const X = 860, Y = 760; for (const [a, b] of [[[X, Y], [X + 6, Y - 120]], [[X + 120, Y], [X + 114, Y - 120]], [[X + 20, Y - 110], [X + 30, Y - 330]], [[X + 120, Y - 110], [X + 128, Y - 330]]]) C.raw(`<path d="M${a[0]},${a[1]}L${b[0]},${b[1]}" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M${a[0]},${a[1]}L${b[0]},${b[1]}" stroke="#4a3a28" stroke-width="8"/>`);
    C.cel(poly([[X - 10, Y - 120], [X + 130, Y - 120], [X + 140, Y - 100], [X - 20, Y - 100]]), '#5a4630', { w: 5 });
    for (const y of [Y - 300, Y - 240, Y - 180]) C.raw(`<path d="M${X + 26},${y}L${X + 126},${y}" stroke="${INK}" stroke-width="10"/><path d="M${X + 26},${y}L${X + 126},${y}" stroke="#4a3a28" stroke-width="5"/>`);
    C.raw(`<path d="M${X - 30},${Y + 10}Q${X + 60},${Y + 40} ${X + 150},${Y + 10}" stroke="${INK}" stroke-width="12" fill="none"/><path d="M${X - 30},${Y + 10}Q${X + 60},${Y + 40} ${X + 150},${Y + 10}" stroke="#4a3a28" stroke-width="6" fill="none"/>`);
    const sh = [[X + 20, Y - 340], [X + 140, Y - 336], [X + 150, Y - 230], [X + 120, Y - 160], [X + 90, Y - 210], [X + 60, Y - 150], [X + 30, Y - 220]]; C.cel(smooth(sh, true, 0.5), '#5a2a2a', { w: 5, shadow: F.crescent(sh, 20), hatch: 0.3 }); }
  // the fire in its ring of stones and the kettle on its trivet
  const K = [430, 760];
  T.flame(C, K[0], K[1] + 60, 110, 70, { light: '#ff9a3a' });
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, x = K[0] + Math.cos(a) * 110, y = K[1] + 70 + Math.sin(a) * 26; C.cel(smooth([[x - 24, y + 6], [x - 18, y - 14], [x + 18, y - 14], [x + 24, y + 6]], true, 0.6), '#4a4640', { w: 4 }); }
  C.cel(smooth([[K[0] - 140, K[1] - 10], [K[0] - 150, K[1] - 130], [K[0] - 80, K[1] - 200], [K[0] + 80, K[1] - 200], [K[0] + 150, K[1] - 130], [K[0] + 140, K[1] - 10], [K[0] + 60, K[1] + 20], [K[0] - 60, K[1] + 20]], true, 0.5), '#1e1c1a', { w: 7, shadow: T.shO([K[0] + 20, K[1] - 200]), rim: [-4, -4], rimCol: '#ff9a3a', rimW: 8 });
  C.raw(`<ellipse cx="${K[0]}" cy="${K[1] - 196}" rx="90" ry="20" fill="#3a4a2a" stroke="${INK}" stroke-width="5"/>`);
  for (let i = 0; i < 7; i++) C.raw(`<circle cx="${f(K[0] - 60 + C.r() * 120)}" cy="${f(K[1] - 200 + (C.r() - 0.5) * 16)}" r="${f(6 + C.r() * 8)}" fill="#5a6a3a" stroke="${INK}" stroke-width="2.5"/>`);
  C.raw(`<path d="M${K[0] - 110},${K[1] - 190}Q${K[0]},${K[1] - 330} ${K[0] + 110},${K[1] - 190}" stroke="${INK}" stroke-width="10" fill="none"/><path d="M${K[0] - 110},${K[1] - 190}Q${K[0]},${K[1] - 330} ${K[0] + 110},${K[1] - 190}" stroke="#4a4642" stroke-width="5" fill="none"/>`);
  C.raw(`<path d="M${K[0] + 140},${K[1] - 120}l70,-40l-10,30Z" fill="#1e1c1a" stroke="${INK}" stroke-width="5"/>`);
  T.puffs(C, K[0], K[1] - 220, 340, 120, { col: '#d8dcc8', op: 0.5, n: 12, drift: 80 });
  C.raw('</g>');
  // the hut's end wall turning away at the left
  C.raw(`<path d="M243,100L180,150L180,560L243,562Z" fill="#2e2820" stroke="${INK}" stroke-width="5"/>`);
  // the stilts under the porch down into the water, the ladder, the black water and its reeds
  for (const x of [270, 420, 600, 790, 960, 1100]) C.raw(`<path d="M${x},790L${x + (x % 7) - 3},960" stroke="${INK}" stroke-width="26"/><path d="M${x},790L${x + (x % 7) - 3},960" stroke="#3a3226" stroke-width="16"/>`);
  for (const x of [330, 860]) C.raw(`<path d="M${x},800L${x + 140},940M${x + 140},800L${x},940" stroke="${INK}" stroke-width="12"/><path d="M${x},800L${x + 140},940M${x + 140},800L${x},940" stroke="#3a3226" stroke-width="6"/>`);
  for (const x of [150, 230]) C.raw(`<path d="M${x + 60},790L${x},960" stroke="${INK}" stroke-width="14"/><path d="M${x + 60},790L${x},960" stroke="#4a3e2c" stroke-width="7"/>`);
  for (let i = 0; i < 6; i++) { const y = 820 + i * 26, t = (y - 790) / 170; C.raw(`<path d="M${f(150 + 60 - 60 * t)},${y}L${f(230 + 60 - 60 * t)},${y}" stroke="${INK}" stroke-width="10"/><path d="M${f(150 + 60 - 60 * t)},${y}L${f(230 + 60 - 60 * t)},${y}" stroke="#5a4a34" stroke-width="5"/>`); }
  C.raw(`<path d="M-10,930Q600,910 1210,930L1210,1090L-10,1090Z" fill="#0c100c" stroke="${INK}" stroke-width="4"/>`);
  for (const x of [270, 420, 600, 790, 960, 1100]) C.raw(`<path d="M${x},940L${x + 4},1040" stroke="#3a3226" stroke-width="12" opacity="0.35"/>`);
  C.lightPool(560, 980, 300, '#ff9a3a', 0.2);
  for (let i = 0; i < 40; i++) { const x = C.r() * 500, y = 940 + C.r() * 150, h = 60 + C.r() * 120; C.raw(`<path d="M${f(x)},${f(y)}q${f((C.r() - 0.5) * 30)},${f(-h * 0.6)} ${f((C.r() - 0.2) * 40)},${f(-h)}" stroke="#2a3220" stroke-width="${f(3 + C.r() * 3)}" fill="none"/>`); }
  C.haze(600, 960, 1400, 120, '#b8c0a8', 0.35);
  C.safe('kettle', 250 + K[0] * 0.7, 30 + (K[1] - 120) * 0.7);
  return C.svg();
};
