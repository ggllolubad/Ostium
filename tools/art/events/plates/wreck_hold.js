'use strict';
// A Wreck's Hold (Stormwrack Coast): down in the hold of a ship the wreckers brought in, the cargo still lashed in place,
// crates and bales; water slopping round them; at the back the brig, its barred door, a pale hand through the bars.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('wreck_hold', { room: 'fleet_hold', crop: { cx: 0.5, zoom: 1.4, cy: 0.5, dim: 0.4 }, light: '#c8d4d8' });
  // the curved ribs of the hull closing in, a grating of grey light from the deck above
  for (let i = 0; i < 7; i++) { const x = 40 + i * 190; C.raw(`<path d="M${x},-10Q${x + (x < 600 ? -60 : 60)},540 ${x + (x < 600 ? 80 : -80)},1090" stroke="${INK}" stroke-width="30" fill="none"/><path d="M${x},-10Q${x + (x < 600 ? -60 : 60)},540 ${x + (x < 600 ? 80 : -80)},1090" stroke="#3a2a1c" stroke-width="20" fill="none"/>`); }
  C.raw(`<path d="M420,-10L780,-10L740,120L460,120Z" fill="#c8d4d8" opacity="0.18"/><path d="M460,120L740,120L900,1000L300,1000Z" fill="#c8d4d8" opacity="0.08"/>`);
  // the brig at the back: a barred door, a hand through the bars
  C.cel(poly([[480, 260], [720, 256], [720, 600], [480, 604]]), '#2a1e14', { w: 6 });
  C.raw(`<rect x="530" y="300" width="140" height="140" fill="#050404" stroke="${INK}" stroke-width="4"/>`);
  for (let i = 0; i < 5; i++) C.raw(`<path d="M${546 + i * 28},300L${546 + i * 28},440" stroke="${INK}" stroke-width="10"/><path d="M${546 + i * 28},300L${546 + i * 28},440" stroke="#4a4642" stroke-width="5"/>`);
  T.handAt(C, [590, 420], [0.2, 1], 40, { skin: '#a8a090' });
  // the cargo: crates and bales lashed under rope, one crate burst and spilling
  const crate = (x, y, w, h) => { T.boxAt(C, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], [w * 0.25, -h * 0.2], { col: '#6a5034', top: '#7a6040', side: '#4a3624' }); C.raw(`<path d="M${x},${y}L${x + w},${y + h}M${x + w},${y}L${x},${y + h}" stroke="#3a2818" stroke-width="5"/>`); };
  crate(100, 620, 260, 200); crate(800, 600, 280, 220); crate(160, 460, 200, 160); crate(860, 430, 220, 170);
  for (const [x, y] of [[420, 760], [700, 740]]) C.cel(smooth([[x - 90, y + 80], [x - 100, y - 30], [x - 60, y - 80], [x + 60, y - 80], [x + 100, y - 30], [x + 90, y + 80]], true, 0.5), '#8a7a58', { w: 5, rim: [-3, -3] });
  C.raw(`<path d="M80,700Q600,640 1120,690" stroke="${INK}" stroke-width="12" fill="none"/><path d="M80,700Q600,640 1120,690" stroke="#9a8462" stroke-width="6" fill="none"/>`);
  // the water slopping round everything
  C.raw(`<path d="M-10,860Q300,840 600,870T1210,850L1210,1090L-10,1090Z" fill="#0e1618" opacity="0.92"/>`);
  for (let i = 0; i < 14; i++) C.raw(`<path d="M${f(C.r() * 1200)},${f(880 + C.r() * 180)}q20,-6 40,0" stroke="#8aa0a8" stroke-width="2" fill="none" opacity="0.4"/>`);
  C.safe('hand', 590, 420);
  return C.svg();
};
