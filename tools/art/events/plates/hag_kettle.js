'use strict';
// The Hag's Kettle (Rotmire): a black kettle bubbling over a little fire on the porch of a stilt hut, steam rolling off
// it, the porch boards slick; the hut's door ajar and dark, the hag away; bunches of drying herbs and bones hung from
// the eaves.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('hag_kettle', { room: 'mire_hut', crop: { cx: 0.28, zoom: 1.5, cy: 0.42, dim: 0.45 }, light: '#ffb060' });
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
  // the fire in its ring of stones and the kettle on its trivet
  const K = [430, 760];
  T.flame(C, K[0], K[1] + 60, 110, 70, { light: '#ff9a3a' });
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, x = K[0] + Math.cos(a) * 110, y = K[1] + 70 + Math.sin(a) * 26; C.cel(smooth([[x - 24, y + 6], [x - 18, y - 14], [x + 18, y - 14], [x + 24, y + 6]], true, 0.6), '#4a4640', { w: 4 }); }
  C.cel(smooth([[K[0] - 140, K[1] - 10], [K[0] - 150, K[1] - 130], [K[0] - 80, K[1] - 200], [K[0] + 80, K[1] - 200], [K[0] + 150, K[1] - 130], [K[0] + 140, K[1] - 10], [K[0] + 60, K[1] + 20], [K[0] - 60, K[1] + 20]], true, 0.5), '#1e1c1a', { w: 7, shadow: T.shR([K[0] + 20, K[1] - 200]), rim: [-4, -4], rimCol: '#ff9a3a', rimW: 8 });
  C.raw(`<ellipse cx="${K[0]}" cy="${K[1] - 196}" rx="90" ry="20" fill="#3a4a2a" stroke="${INK}" stroke-width="5"/>`);
  for (let i = 0; i < 7; i++) C.raw(`<circle cx="${f(K[0] - 60 + C.r() * 120)}" cy="${f(K[1] - 200 + (C.r() - 0.5) * 16)}" r="${f(6 + C.r() * 8)}" fill="#5a6a3a" stroke="${INK}" stroke-width="2.5"/>`);
  C.raw(`<path d="M${K[0] - 110},${K[1] - 190}Q${K[0]},${K[1] - 330} ${K[0] + 110},${K[1] - 190}" stroke="${INK}" stroke-width="10" fill="none"/><path d="M${K[0] - 110},${K[1] - 190}Q${K[0]},${K[1] - 330} ${K[0] + 110},${K[1] - 190}" stroke="#4a4642" stroke-width="5" fill="none"/>`);
  C.raw(`<path d="M${K[0] + 140},${K[1] - 120}l70,-40l-10,30Z" fill="#1e1c1a" stroke="${INK}" stroke-width="5"/>`);
  T.puffs(C, K[0], K[1] - 220, 340, 120, { col: '#d8dcc8', op: 0.5, n: 12, drift: 80 });
  C.safe('kettle', K[0], K[1] - 120);
  return C.svg();
};
