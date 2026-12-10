'use strict';
// The Bone Scribe (anywhere): a skeleton seated at a writing desk, the quill still in its fingers, the page before it
// half written in a hand you cannot read; a guttered candle and an inkwell beside it.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('bone_scribe', { room: 'ossuary', crop: { cx: 0.5, zoom: 1.45, cy: 0.45, dim: 0.45 }, light: '#ffd8a0' });
  C.floor(900, '#16120e');
  T.candle(C, [880, 560], 70, { lit: true });
  // the desk: a sloped top on a heavy frame
  C.cel(poly([[300, 600], [960, 570], [990, 620], [280, 656]]), '#4a3424', { w: 6, rim: [-3, -3] });
  C.cel(poly([[300, 656], [980, 620], [980, 900], [300, 920]]), '#3a2a1c', { w: 6, shadow: T.shR([700, 620]) });
  // the page, half written: lines of ink down its top half (texture, not words), blank below
  C.cel(poly([[520, 560], [780, 548], [800, 616], [530, 628]]), '#d8ccb0', { w: 4.5, hatch: 0 });
  for (let i = 0; i < 4; i++) C.raw(`<path d="M${534 + i * 2},${566 + i * 10}c30,-4 60,4 90,-2s60,4 ${i === 3 ? 30 : 140},-4" stroke="#2a2018" stroke-width="2.5" fill="none"/>`);
  C.cel(smooth([[820, 570], [850, 566], [856, 596], [818, 600]], true, 0.4), '#1a1a20', { w: 4 });
  // the skeleton in its chair, leaning over the page: ribs, spine, the skull bowed, the arm reaching to the page
  C.cel(poly([[180, 440], [300, 430], [320, 920], [200, 920]]), '#2e2016', { w: 6 });
  const sp = [[330, 760], [360, 660], [400, 560], [450, 480]];
  C.raw(`<path d="${smooth(sp, false)}" stroke="${INK}" stroke-width="20" fill="none" stroke-linecap="round"/><path d="${smooth(sp, false)}" stroke="#c8bea6" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="14 4"/>`);
  for (let i = 0; i < 6; i++) { const t = i / 6, p = [360 + t * 80, 640 - t * 140]; C.raw(`<path d="M${f(p[0])},${f(p[1])}q${f(70 - i * 4)},${f(10 + i * 4)} ${f(90 - i * 6)},${f(70 - i * 6)}" stroke="${INK}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M${f(p[0])},${f(p[1])}q${f(70 - i * 4)},${f(10 + i * 4)} ${f(90 - i * 6)},${f(70 - i * 6)}" stroke="#c8bea6" stroke-width="6" fill="none" stroke-linecap="round"/>`); }
  C.cel(smooth([[290, 780], [340, 750], [390, 790], [350, 820]], true, 0.6), '#c8bea6', { w: 5 });
  T.skull(C, [500, 430], 120, { a: 28 });
  // the arm: upper arm and forearm bones, the hand's small bones round the quill, its point on the page
  const bone = (a, b, w) => C.raw(`<path d="M${a[0]},${a[1]}L${b[0]},${b[1]}" stroke="${INK}" stroke-width="${w + 7}" stroke-linecap="round"/><path d="M${a[0]},${a[1]}L${b[0]},${b[1]}" stroke="#c8bea6" stroke-width="${w}" stroke-linecap="round"/>`);
  bone([450, 500], [520, 640], 14); bone([520, 640], [640, 580], 11); bone([522, 648], [640, 594], 8);
  for (let i = 0; i < 4; i++) bone([640 + i * 4, 584 + i * 4], [668 + i * 6, 576 + i * 6], 5);
  C.raw(`<path d="M670,590L760,470" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M700,550C720,500 770,450 790,430C770,480 740,520 700,550Z" fill="#e8e4dc" stroke="${INK}" stroke-width="3"/>`);
  C.safe('quill', 680, 590);
  return C.svg();
};
