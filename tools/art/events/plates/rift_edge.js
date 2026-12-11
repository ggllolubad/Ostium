'use strict';
// The Edge of the Rift (Torn Sky): the broken causeway of the ruins ends at a tear in the sky; through the tear, in the
// void beyond, something looks back (the void is the one place eyes belong).
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('rift_edge', { room: 'sky_ruins', crop: { cx: 0.5, zoom: 1.2, cy: 0.42, dim: 0.6 }, light: '#c8b8e0' });
  // the tear: a ragged split in the sky, the void black inside it
  const tear = smooth([[620, 60], [700, 180], [760, 340], [740, 480], [680, 620], [600, 700], [540, 600], [500, 460], [520, 300], [570, 160]], true, 0.4);
  C.raw(`<path d="${tear}" fill="#040208" stroke="#e8d8ff" stroke-width="10" opacity="0.95"/><path d="${tear}" fill="none" stroke="${INK}" stroke-width="5"/>`);
  for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2; C.raw(`<path d="M${f(630 + Math.cos(t) * 130)},${f(380 + Math.sin(t) * 320)}l${f(Math.cos(t) * 40)},${f(Math.sin(t) * 40)}" stroke="#c8b8e8" stroke-width="3" opacity="0.5"/>`); }
  // the eye in the void, looking back
  const E = [630, 400];
  C.raw(`<path d="M${E[0] - 90},${E[1]}Q${E[0]},${E[1] - 70} ${E[0] + 90},${E[1]}Q${E[0]},${E[1] + 70} ${E[0] - 90},${E[1]}Z" fill="#d8d0c0" stroke="${INK}" stroke-width="6"/><circle cx="${E[0] + 6}" cy="${E[1]}" r="38" fill="#4a2a5a" stroke="${INK}" stroke-width="4"/><circle cx="${E[0] + 6}" cy="${E[1]}" r="17" fill="#040208"/><circle cx="${E[0] - 4}" cy="${E[1] - 12}" r="6" fill="#ffffff" opacity="0.8"/>`);
  // the causeway: broken flagstones running out to the brink, fragments falling away
  C.raw(`<path d="M-10,1090L-10,860L420,760L800,760L1210,860L1210,1090Z" fill="#5a5450" stroke="${INK}" stroke-width="5"/>`);
  for (let i = 0; i < 7; i++) C.raw(`<path d="M${-60 + i * 210},1090L${360 + i * 80},770" stroke="#2a2624" stroke-width="4" opacity="0.7"/>`);
  C.cel(poly([[420, 760], [800, 760], [760, 720], [450, 724]]), '#6a6460', { w: 5, rim: [-3, -3] });
  for (const [x, y, s] of [[560, 690, 30], [700, 650, 20], [480, 620, 16]]) C.cel(T.box([x, y], s, s * 0.6), '#6a6460', { w: 4 });
  C.safe('eye', E[0], E[1]);
  return C.svg();
};
