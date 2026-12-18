'use strict';
// Watchful. Wide, a dark room, reversed. Chain: the Pursuivant (mirrored, at the right) stands at the low ready, his bow
// loaded and spanned, watching the dark -> a candle burning on a stone ledge beside him lights him warm from below and
// the side -> the bolt's silvered tip catches the candlelight in a hard glint -> out in the dark at the left, faint
// hooded shapes with their eyes, held off (Span; draw 1 next round: he sees them coming).
// The candle: a thick tallow candle on the ledge, wax runs down its side, a pool at its foot, the black wick, a small
// flame with real tongues, a warm pool of light on the ledge. The card's light sits at the candle.
// Layers: dark wash over the left -> hooded eyes -> ledge -> figure -> candle -> glow and the glint.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), AL = require('../parts_al'), S = require('../surf'), HX = require('../parts_hx'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_watchful', { land: [960, 330] });
  P.inkDefs(C);
  // hooded foes out in the dark (the stock foes, held back), then the dark washed over them, then their eyes again
  const Fs = [[120, 300, 0.85], [270, 250, 0.7], [400, 210, 0.55]].map(([x, h, a]) => [hy.foe(C, 'stand', { at: [x, 560], h: h + 120, back: true }), a]);
  const dk = 'wd' + C.id_(); C.def(`<radialGradient id="${dk}" gradientUnits="userSpaceOnUse" cx="960" cy="330" r="900"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="0.45" stop-color="#000" stop-opacity="0.35"/><stop offset="1" stop-color="#000" stop-opacity="0.75"/></radialGradient>`);
  C.raw(`<rect width="1120" height="612" fill="url(#${dk})"/>`);
  for (const [F, a] of Fs) AL.foeEyes(C, F, a);
  S.floorFade(C, 500, { col: '#2a2018', op: 0.85, band: 90 });
  const s = 0.82, o = { at: [760, 395], scale: s, mirror: true };
  const R = A.hero(C, {}, o); const B = A.bow(R);
  // the ledge: a stone block at the right, its top lit by the candle
  S.slab(C, 900, 1150, 440, 462, { col: '#5e5a52', inset: 20, bottom: 640 });
  R.put();
  // the candle on the ledge
  const cb = [990, 452], ch = 116, cw = 40;
  AL.tube(C, [[cb[0], cb[1]], [cb[0], cb[1] - ch / 2], [cb[0], cb[1] - ch]], cw, cw * 0.94, { col: '#d8c8a0', dark: '#6a5a40', lite: '#fff4d8', spec: '#ffffff', lx: -1, w: 2.6, cap: 'butt' });
  C.raw(`<ellipse cx="${f(cb[0])}" cy="${f(cb[1] - ch)}" rx="${f(cw / 2)}" ry="5" fill="#efe2c0" stroke="${INK}" stroke-width="2"/>`);
  for (const [dx, L] of [[-10, 34], [6, 52], [12, 22]]) C.raw(`<path d="M${f(cb[0] + dx)},${f(cb[1] - ch + 2)}q-3,${f(L * 0.5)} 0,${f(L)}q4,6 0,10" stroke="${INK}" stroke-width="7.4" fill="none" stroke-linecap="round"/><path d="M${f(cb[0] + dx)},${f(cb[1] - ch + 2)}q-3,${f(L * 0.5)} 0,${f(L)}q4,6 0,10" stroke="#f0e4c4" stroke-width="4.6" fill="none" stroke-linecap="round"/>`);
  C.raw(`<ellipse cx="${f(cb[0] + 4)}" cy="${f(cb[1] + 3)}" rx="30" ry="6" fill="#e8dcb8" stroke="${INK}" stroke-width="1.6"/>`);
  C.raw(`<path d="M${f(cb[0])},${f(cb[1] - ch)}l1,-10" stroke="#1a1410" stroke-width="2.4"/>`);
  C.glow(cb[0], cb[1] - ch - 24, 220, '#ffb060', 0.55);
  AL.fireO(C, [cb[0] + 1, cb[1] - ch - 8], 26, 60, { n: 2, smoke: 0.2, drift: 0.1, embers: 0, bare: true });
  // the glint on the bolt's silver tip
  HX.glint(C, B.boltTip, 30, -30);
  A.log('pv_watchful', `tip ${B.boltTip.map(Math.round)} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};
